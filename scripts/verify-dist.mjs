import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {JSDOM} from 'jsdom';
const dist=new URL('../dist/',import.meta.url);
const release=JSON.parse(readFileSync(new URL('release.json',dist),'utf8'));
let references=0;
for(const [file,hash] of Object.entries(release.files)){
 const path=new URL(file,dist), content=readFileSync(path,'utf8');
 if(createHash('sha256').update(content).digest('hex')!==hash)throw Error('Release hash mismatch: '+file);
 if(/\.(?:js|json|html)$/.test(file)&&/"(?:supplier_cost_cents|retailBaseline|retailSources)"\s*:/.test(content))throw Error('Private cost reference in public artifact: '+file);
 if(file.endsWith('.js'))execFileSync(process.execPath,['--check',path.pathname]);
 if(file.endsWith('.html')){
  const dom=new JSDOM(content);
  for(const element of dom.window.document.querySelectorAll('[src],link[href],a[href]')){
   const value=element.getAttribute('src')||element.getAttribute('href');
   if(!value||!value.startsWith('/')||value.startsWith('//'))continue;
   const url=new URL(value,'https://local.test');
   if(url.pathname==='/'||url.pathname.startsWith('/api/'))continue;
   if(!existsSync(new URL('.'+url.pathname,dist)))throw Error('Missing published reference: '+file+' → '+value);
   if(/\.(js|css)$/.test(url.pathname)&&url.searchParams.get('v')!==release.commit.slice(0,12))throw Error('Stale asset version: '+file+' → '+value);
   references++;
  }
  dom.window.close();
 }
 for(const match of content.matchAll(/(?:from\s*|import\s*\()(['"])(\.\.?\/[^'"?]+\.(?:js|mjs))(?:\?[^'"]*)?\1/g)){
  if(!existsSync(new URL(match[2],path)))throw Error('Unpublished module: '+file+' → '+match[2]);
 }
}
for(const required of ['app.js','styles.css','project-options.js','room-projects.js','index.html','project-calculator-options.js']){
 if(!release.files[required])throw Error('Missing release file: '+required);
}

const securityText=readFileSync(new URL('.well-known/security.txt',dist),'utf8');
if(securityText!==readFileSync(new URL('security.txt',dist),'utf8'))throw Error('Security disclosure copies differ');
if(!release.files['security.txt']||!release.files['.well-known/security.txt'])throw Error('Missing release hash for security disclosure');
if(!/^Contact: mailto:niksremodeling@gmail\.com$/m.test(securityText)||!/^Expires: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/m.test(securityText)||!securityText.includes('Canonical: https://niksremodeling.com/.well-known/security.txt'))throw Error('Invalid public security disclosure format');
const headers=readFileSync(new URL('_headers',dist),'utf8');
if(!/^  Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'$/m.test(headers)||!headers.includes('Content-Security-Policy-Report-Only:'))throw Error('Missing enforced and report-only CSP baseline');
if(!headers.includes('/.well-known/security.txt\n  Content-Type: text/plain; charset=utf-8'))throw Error('Missing security.txt MIME type rule');

console.log(`Published artifact verified: ${Object.keys(release.files).length} file hashes, ${references} references, all JavaScript syntax and HTML asset versions.`);
