const VISIT_LEASE = '10 minutes';
const LEGACY_IDLE = '24 hours';
const FREE_USAGE = '^(trial_|free_|private_full_)';

export function photoVisitId(value) {
  return typeof value === 'string' && /^[a-f0-9]{32}$/.test(value) ? value : '';
}

export function createUnpaidPhotoStore(pool, { prepare = async () => {}, logger = console } = {}) {
  let initialized;
  let activeCursor = '', legacyCursor = '';
  let sweeping = false;

  const ready = () => initialized || (initialized = (async () => {
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      await db.query("SET LOCAL lock_timeout='5s'");
      await db.query('SELECT pg_advisory_xact_lock(714269092)');
      await db.query(`CREATE TABLE IF NOT EXISTS photo_visits (
        id text PRIMARY KEY, last_seen_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        closed boolean NOT NULL DEFAULT false
      )`);
      await db.query(`CREATE TABLE IF NOT EXISTS photo_visit_scopes (
        scope text NOT NULL, visit_id text NOT NULL REFERENCES photo_visits(id) ON DELETE CASCADE,
        PRIMARY KEY(scope,visit_id)
      )`);
      await db.query('CREATE INDEX IF NOT EXISTS photo_visit_scopes_visit_idx ON photo_visit_scopes(visit_id,scope)');
      await db.query('COMMIT');
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  })().catch(error => { initialized = null; throw error; }));

  // Closing before an interrupted upload finishes must also mark its future rows.
  async function heartbeat(visit, closed = false) {
    await ready();
    await pool.query(`INSERT INTO photo_visits(id,closed) VALUES($1,$2)
      ON CONFLICT(id) DO UPDATE SET closed=photo_visits.closed OR EXCLUDED.closed,
        last_seen_at=clock_timestamp() WHERE NOT photo_visits.closed`, [visit, closed]);
  }

  async function activeVisits(ids) {
    await ready();
    const result = await pool.query(`SELECT id FROM photo_visits WHERE id=ANY($1::text[])
      AND NOT closed AND last_seen_at>statement_timestamp()-$2::interval`, [ids, VISIT_LEASE]);
    return new Set(result.rows.map(row => row.id));
  }

  async function track(visit, scope, db) {
    if (!photoVisitId(visit)) return;
    // The caller starts tracking before opening its write transaction. The
    // transaction binds the lease to the exact work that owns the image.
    await db.query(`INSERT INTO photo_visit_scopes(scope,visit_id) VALUES($1,$2)
      ON CONFLICT DO NOTHING`, [scope, visit]);
  }

  async function trackJob(visit, wallet, job) {
    await heartbeat(visit);
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      const link = await db.query(
        'SELECT work_id FROM download_work_jobs WHERE job_id=$1 AND wallet_id=$2', [job, wallet]
      );
      const work = link.rows[0]?.work_id;
      const owned = work
        ? await db.query('SELECT id FROM download_works WHERE id=$1 AND wallet_id=$2 FOR KEY SHARE', [work, wallet])
        : await db.query('SELECT id FROM ai_jobs WHERE id=$1 AND wallet_id=$2 FOR KEY SHARE', [job, wallet]);
      if (owned.rowCount) await track(visit, work || 'job:' + job, db);
      await db.query('COMMIT');
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  const liveVisit = `SELECT 1 FROM photo_visit_scopes s JOIN photo_visits v ON v.id=s.visit_id
    WHERE s.scope=$1 AND NOT v.closed AND v.last_seen_at>statement_timestamp()-$2::interval`;

  async function discard({ id, wallet, work }) {
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      await db.query("SET LOCAL lock_timeout='2s'");
      await db.query("SET LOCAL statement_timeout='12s'");
      // Payment settlement and checkout reservations take this same lock.
      const owner = await db.query('SELECT id FROM wallets WHERE id=$1 FOR UPDATE SKIP LOCKED', [wallet]);
      if (!owner.rowCount) { await db.query('ROLLBACK'); return 0; }
      const target = work
        ? await db.query('SELECT id,created_at AS touched FROM download_works WHERE id=$1 AND wallet_id=$2 FOR UPDATE SKIP LOCKED', [id, wallet])
        : await db.query(`SELECT j.id,j.updated_at AS touched FROM ai_jobs j WHERE j.id=$1 AND j.wallet_id=$2
          AND NOT EXISTS(SELECT 1 FROM download_work_jobs m WHERE m.job_id=j.id) FOR UPDATE SKIP LOCKED`, [id, wallet]);
      if (!target.rowCount) { await db.query('ROLLBACK'); return 0; }

      const scope = work ? id : 'job:' + id;
      // Read after locking so a concurrent purchase or a second tab's newly
      // linked lease is visible. Legacy clients without a lease age out.
      const { rows: [keep] } = await db.query(`SELECT EXISTS(${liveVisit}) AS active,
        EXISTS(SELECT 1 FROM photo_visit_scopes WHERE scope=$1) AS tracked,
        EXISTS(SELECT 1 FROM promptpay_work_intents i WHERE i.wallet_id=$3 AND i.active AND (
          i.work_scope=$1 OR i.job_id=$4 OR i.job_id IN (
            SELECT m.job_id FROM download_work_jobs m WHERE m.wallet_id=$3 AND m.work_id=$1
          )
        )) AS pending,
        (SELECT statement_timestamp()-$5::interval) AS legacy_cutoff`, [scope, VISIT_LEASE, wallet, work ? '' : id, LEGACY_IDLE]);
      if (keep.active || keep.pending) { await db.query('COMMIT'); return 0; }

      const removed = await db.query(`WITH victims AS (
        SELECT j.id FROM ai_jobs j
        WHERE j.wallet_id=$1 AND (CASE WHEN $2::boolean THEN EXISTS (
          SELECT 1 FROM download_work_jobs m WHERE m.job_id=j.id AND m.work_id=$3 AND m.wallet_id=$1
        ) ELSE j.id=$3 END)
        AND ($4 OR j.updated_at <= $5)
        AND j.usage_id ~ $6
        AND NOT EXISTS (SELECT 1 FROM photo_visit_scopes s JOIN photo_visits v ON v.id=s.visit_id
          WHERE s.scope='job:'||j.id AND NOT v.closed AND v.last_seen_at>statement_timestamp()-$7::interval)
        AND NOT EXISTS (SELECT 1 FROM paid_image_unlocks u WHERE u.wallet_id=$1 AND (
          u.job_id=j.id OR ($2 AND (u.full_edit OR NOT u.photo_only) AND EXISTS (
            SELECT 1 FROM download_work_jobs peer WHERE peer.work_id=$3 AND peer.wallet_id=$1 AND peer.job_id=u.job_id
          ))
        ))
        AND NOT EXISTS (SELECT 1 FROM premium_hair_unlocks u WHERE u.wallet_id=$1 AND u.job_id=j.id)
        AND NOT EXISTS (SELECT 1 FROM purchased_photo_files p WHERE p.wallet_id=$1 AND j.id=ANY(p.job_ids))
        AND NOT EXISTS (SELECT 1 FROM package_unlock_code_redemptions p WHERE p.wallet_id=$1 AND p.job_id=j.id)
        AND NOT EXISTS (SELECT 1 FROM download_payment_receipts r WHERE r.wallet_id=$1 AND NOT r.overlap
          AND (r.work_scope='job:'||j.id OR ($2 AND r.work_scope=$3)))
        AND NOT EXISTS (SELECT 1 FROM download_legacy_works l WHERE l.wallet_id=$1 AND j.id=ANY(l.job_ids))
        AND NOT EXISTS (SELECT 1 FROM saved_studio_work s WHERE s.wallet_id=$1 AND
          (s.project->>'downloadWorkId'=$3 OR s.project @> jsonb_build_object('layers',jsonb_build_array(jsonb_build_object('jobId',j.id)))))
        AND NOT ($2 AND EXISTS (SELECT 1 FROM download_work_jobs m JOIN ai_jobs paid
          ON paid.id=m.job_id AND paid.wallet_id=m.wallet_id WHERE m.work_id=$3 AND m.wallet_id=$1
          AND paid.status='completed' AND left(paid.usage_id,4)='use_' AND left(paid.usage_id,7)<>'use_ta_'))
        ORDER BY j.id LIMIT 100 FOR UPDATE OF j SKIP LOCKED
      ), deleted AS (
        DELETE FROM ai_jobs j USING victims v WHERE j.id=v.id RETURNING j.id,j.usage_id
      ), spent AS (
        UPDATE trial_previews t SET status='completed',completed_at=clock_timestamp() FROM deleted d
        WHERE t.id=d.usage_id AND t.status='reserved'
      ) SELECT count(*)::int AS count FROM deleted`, [wallet, work, id, keep.tracked, keep.legacy_cutoff, FREE_USAGE, VISIT_LEASE]);

      let cleared = 0;
      if (work && (keep.tracked || target.rows[0].touched <= keep.legacy_cutoff)) {
        const result = await db.query(`UPDATE download_works w SET canonical_image=NULL,canonical_type=NULL
          WHERE w.id=$1 AND w.wallet_id=$2 AND w.canonical_image IS NOT NULL AND w.legacy_work_id IS NULL
          AND NOT EXISTS (SELECT 1 FROM download_work_jobs m JOIN ai_jobs j ON j.id=m.job_id
            WHERE m.work_id=w.id AND m.wallet_id=w.wallet_id)
          AND NOT EXISTS (SELECT 1 FROM thai_work_ai_grants g WHERE g.work_id=w.id AND g.wallet_id=w.wallet_id)
          AND NOT EXISTS (SELECT 1 FROM thai_work_replacements r WHERE r.work_id=w.id AND r.wallet_id=w.wallet_id)
          AND NOT EXISTS (SELECT 1 FROM purchased_photo_files p WHERE p.wallet_id=w.wallet_id AND p.work_scope=w.id)
          AND NOT EXISTS (SELECT 1 FROM download_payment_receipts r WHERE r.wallet_id=w.wallet_id AND r.work_scope=w.id AND NOT r.overlap)
          AND NOT EXISTS (SELECT 1 FROM saved_studio_work s WHERE s.wallet_id=w.wallet_id AND s.project->>'downloadWorkId'=w.id)
          AND NOT EXISTS (SELECT 1 FROM download_work_jobs m JOIN paid_image_unlocks u ON u.job_id=m.job_id AND u.wallet_id=m.wallet_id
            WHERE m.work_id=w.id AND m.wallet_id=w.wallet_id)`, [id, wallet]);
        cleared = result.rowCount;
      }
      await db.query('COMMIT');
      return removed.rows[0].count + cleared;
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  let prepared;
  function prepareCleanup() {
    return prepared || (prepared = prepare().catch(error => { prepared = null; throw error; }));
  }

  async function candidates(after, visit, trackedOnly) {
    const result = await pool.query(`WITH scopes AS (
      SELECT w.id,w.id AS scope,w.wallet_id AS wallet,true AS work,w.created_at AS touched
      FROM download_works w WHERE w.id>$1 AND (
        w.canonical_image IS NOT NULL OR EXISTS (
          SELECT 1 FROM download_work_jobs m JOIN ai_jobs j ON j.id=m.job_id
          WHERE m.work_id=w.id AND m.wallet_id=w.wallet_id AND j.usage_id ~ $5
        )
      )
      UNION ALL
      SELECT j.id,'job:'||j.id,j.wallet_id,false,j.updated_at FROM ai_jobs j
      WHERE 'job:'||j.id>$1 AND j.usage_id ~ $5
        AND NOT EXISTS(SELECT 1 FROM download_work_jobs m WHERE m.job_id=j.id)
    )
    SELECT id,scope,wallet,work FROM scopes x
    WHERE NOT EXISTS (SELECT 1 FROM photo_visit_scopes s JOIN photo_visits v ON v.id=s.visit_id
      WHERE s.scope=x.scope AND NOT v.closed AND v.last_seen_at>statement_timestamp()-$3::interval)
    AND (CASE WHEN $2::text IS NOT NULL THEN EXISTS (
      SELECT 1 FROM photo_visit_scopes s WHERE s.scope=x.scope AND s.visit_id=$2
    ) WHEN $6::boolean THEN EXISTS (SELECT 1 FROM photo_visit_scopes s WHERE s.scope=x.scope)
    ELSE x.touched<=statement_timestamp()-$4::interval AND NOT EXISTS (
      SELECT 1 FROM photo_visit_scopes s WHERE s.scope=x.scope
    ) END)
    ORDER BY scope LIMIT 40`, [after, visit || null, VISIT_LEASE, LEGACY_IDLE, FREE_USAGE, trackedOnly]);
    return result.rows;
  }

  async function discardBatch(after, visit = '', trackedOnly = false) {
    await ready();
    await prepareCleanup();
    const items = await candidates(after, visit, trackedOnly);
    let removed = 0;
    for (const item of items) {
      try { removed += await discard(item); }
      catch (error) { logger.warn('Unpaid photo cleanup will retry', { code: error.code || 'cleanup_failed' }); }
    }
    return { removed, next: items.at(-1)?.scope || '', more: items.length === 40 };
  }

  return {
    ready, heartbeat, activeVisits, track, trackJob,
    async close(visit) {
      await heartbeat(visit, true);
      return discardBatch('', visit);
    },
    async sweep() {
      if (sweeping) return 0;
      sweeping = true;
      try {
        // Preserve the user's exit timing even while clearing the old backlog.
        const active = await discardBatch(activeCursor, '', true);
        activeCursor = active.more ? active.next : '';
        const legacy = await discardBatch(legacyCursor);
        legacyCursor = legacy.more ? legacy.next : '';
        return active.removed + legacy.removed;
      } finally {
        sweeping = false;
      }
    }
  };
}
