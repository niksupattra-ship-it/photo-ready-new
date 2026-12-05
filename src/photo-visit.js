const ENDPOINT = '/api/photo-visit';

export function createPhotoVisit({ target = window, request = fetch, cryptoSource = crypto } = {}) {
  let visit = '';
  let timer;
  let reloadOnRestore = false;
  const linkedJobs = new Set();

  function send(action) {
    if (!visit) return;
    void request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, visit }),
      keepalive: true
    }).catch(() => {});
  }

  function close() {
    if (!visit) return;
    send('leave');
    target.clearInterval(timer);
    visit = '';
    linkedJobs.clear();
  }

  target.addEventListener('pagehide', event => {
    reloadOnRestore = event.persisted && Boolean(visit);
    close();
  });
  target.addEventListener('pageshow', event => {
    if (event.persisted && reloadOnRestore) target.location.reload();
  });
  target.addEventListener('online', () => send('stay'));
  target.document.addEventListener('visibilitychange', () => {
    if (target.document.visibilityState === 'visible') send('stay');
  });

  return {
    close,
    optionsFor(url, options) {
      const createsPhoto = options.method === 'POST' && /^\/api\/(?:ai-jobs|source-downloads|youcam\/hair\/jobs)$/.test(url);
      const job = (!options.method || options.method === 'GET') && /^\/api\/ai-jobs\/(job_[a-f0-9]{36})$/.exec(url)?.[1];
      if (!createsPhoto && (!job || linkedJobs.has(job))) return options;
      if (!visit) {
        const bytes = cryptoSource.getRandomValues(new Uint8Array(16));
        visit = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
        timer = target.setInterval(() => send('stay'), 45000);
      }
      if (job) linkedJobs.add(job);
      const headers = new Headers(options.headers);
      headers.set('X-IDPROM-Photo-Visit', visit);
      return { ...options, headers };
    }
  };
}
