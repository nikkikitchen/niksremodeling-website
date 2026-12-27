// Cloudflare Pages: add crawl-ready metadata to the existing project template.
// The same HTML body and existing quote/calculator scripts continue unchanged.
import { applyPageMetadata, projectMetadata } from './_lib/page-seo.mjs';

export async function onRequestGet(context) {
  const metadata = projectMetadata(context.request.url);
  const response = await context.next();
  if (!metadata || !response.ok || !(response.headers.get('content-type') || '').includes('text/html')) return response;
  const headers = new Headers(response.headers);
  // Content has changed, so the upstream entity validators are no longer valid.
  headers.delete('content-length');
  headers.delete('etag');
  headers.delete('content-encoding');
  return new Response(applyPageMetadata(await response.text(), metadata), {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
