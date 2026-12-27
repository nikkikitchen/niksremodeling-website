import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyPageMetadata, buildSitemap, pageMetadata, projectSlugs, projectMetadata } from '../functions/_lib/page-seo.mjs';
import { onRequestGet } from '../functions/project.js';

const original = readFileSync(new URL('../project.html', import.meta.url), 'utf8');
const body = html => html.slice(html.indexOf('<body'));

test('each public and project page has distinct metadata and a self-canonical clean URL', () => {
 const pages = [...Object.values(pageMetadata), ...projectSlugs.map(slug=>projectMetadata('https://niksremodeling.com/project?project='+slug))];
 for (const key of ['title','description','url']) assert.equal(new Set(pages.map(p=>p[key])).size,pages.length,key);
 for (const page of pages) {
   assert.ok(page.url.startsWith('https://niksremodeling.com/'));
   assert.ok(!new URL(page.url).pathname.endsWith('.html'));
   assert.ok(page.title && page.description);
 }
 assert.ok(projectSlugs.includes('bathrooms') && projectSlugs.includes('kitchen-pantry'));
 assert.equal(projectSlugs.length,16);
 assert.equal(projectMetadata('https://niksremodeling.com/project?project=__proto__'),null);
 assert.equal(projectMetadata('https://niksremodeling.com/project?project=<script>'),null);
});

test('metadata changes only head and avoids duplicate tags', () => {
 for (const [file, meta] of Object.entries(pageMetadata)) {
  const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const result=applyPageMetadata(html,meta);
  const head=result.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)[0];
  assert.equal(body(result),body(html),file);
  for(const pattern of [/<title\b/g,/<meta name="description"/g,/<link rel="canonical"/g,/<meta property="og:title"/g,/<meta property="og:description"/g,/<meta property="og:url"/g])
   assert.equal([...head.matchAll(pattern)].length,1,file+': '+pattern);
  assert.ok(head.includes(meta.url),file);
 }
});

test('project Pages Function changes metadata, not calculator or quote HTML', async () => {
 for (const slug of projectSlugs) {
  const url='https://niksremodeling.com/project?project='+slug;
  const response=await onRequestGet({request:new Request(url),next:async()=>new Response(original,{headers:{'content-type':'text/html; charset=utf-8','etag':'"old"','content-length':String(original.length)}})});
  const result=await response.text();
  assert.equal(response.status,200);
  assert.equal(response.headers.get('etag'),null);
  assert.equal(body(result),body(original));
  assert.ok(result.includes('<link rel="canonical" href="'+url+'">'));
  assert.notEqual(result.match(/<title>(.*?)<\/title>/)[1],original.match(/<title>(.*?)<\/title>/)[1]);
 }
 const unchanged=await onRequestGet({request:new Request('https://niksremodeling.com/project?project=unknown'),next:async()=>new Response(original,{headers:{'content-type':'text/html'}})});
 assert.equal(await unchanged.text(),original);
});

test('expanded XML sitemap contains only unique indexable clean destinations', () => {
 const output=buildSitemap();
 const urls=[...output.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
 assert.equal(urls.length,Object.keys(pageMetadata).length+projectSlugs.length);
 assert.equal(new Set(urls).size,urls.length);
 for (const url of urls) {
   assert.ok(!new URL(url).pathname.endsWith('.html'));
   assert.ok(!/cart|payment|product-search|giveaway/.test(new URL(url).pathname));
 }
 assert.ok(urls.includes('https://niksremodeling.com/security'));
 assert.ok(urls.includes('https://niksremodeling.com/project?project=bathrooms'));
 assert.equal(readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8'),output);
});
