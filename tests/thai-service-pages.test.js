import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { registerThaiServicePages } from '../thai-service-pages.js';

const publicPath = fileURLToPath(new URL('../public', import.meta.url));
const routes = [
  '/government-photo', '/khaki-photo', '/white-uniform-photo', '/student-photo',
  '/job-photo', '/change-outfit', '/change-hairstyle', '/photo-1-inch', '/photo-2-inch',
];

test('Thai service URLs provide indexable HTML and keep the original job link working', async t => {
  const app = express();
  registerThaiServicePages(app, publicPath);
  app.use(express.static(publicPath));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const sitemap = await fetch(base + '/sitemap.xml').then(res => res.text());
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const titles = new Set();
  const assets = new Set();

  for (const route of routes) {
    const response = await fetch(base + route, { redirect: 'manual' });
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type'), /^text\/html/);
    const html = await response.text();
    const canonical = `https://idpromth.com${route}`;
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), route);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`), route);
    assert.match(html, /<html lang="th">/);
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.match(html, /<h1\b[^>]*>[^<]+<\/h1>/);
    assert.match(html, /href="\/"/);
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), route);
    assert.ok(home.includes(`href="${route}"`), route);
    titles.add(html.match(/<title>([^<]+)<\/title>/)?.[1]);
    for (const [, src] of html.matchAll(/<img\b[^>]* src="(\/assets\/[^"]+)"/g)) assets.add(src);
  }

  assert.equal(titles.size, routes.length);
  assert.ok(!titles.has(undefined));
  for (const src of assets) {
    const asset = await fetch(base + src, { method: 'HEAD' });
    assert.equal(asset.status, 200, src);
    assert.match(asset.headers.get('content-type'), /^image\//);
  }

  assert.ok(sitemap.includes('<loc>https://idpromth.com/id-photo/</loc>'));
  assert.ok(!sitemap.includes('/job-photo.html'));
  for (const [requested, target] of [
    ['/job-photo.html?utm_source=search', '/job-photo?utm_source=search'],
    ['/photo-1-inch/', '/photo-1-inch'],
  ]) {
    const response = await fetch(base + requested, { redirect: 'manual' });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), target);
  }
});
