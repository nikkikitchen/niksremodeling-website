import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Security package starting prices and quote-only tasks agree',()=>{
 const dom=new JSDOM(read('security.html'));try{
 const cards=[...dom.window.document.querySelectorAll('.nr-security-package')];
 assert.equal(cards.length,3);
 const installation=read('installation.html');
 for(const [i,[tier,price]] of [['basic',225],['standard',550],['deluxe',900]].entries()){
  assert.equal(cards[i].querySelector('h3').textContent.toLowerCase(),tier);
  assert.equal(cards[i].querySelector('.nr-security-price').textContent,'Starting at$'+price);
  const path='/installation.html#labor-task-security-package-'+tier;
  assert.equal(cards[i].querySelector('a').getAttribute('href'),path);
  const task=installation.match(new RegExp('\\{"id":"security-package-'+tier+'"[^}]+\\}'));
  assert.ok(task);const detail=JSON.parse(task[0]);assert.equal(detail.price,null);assert.equal(detail.status,'pending');assert.ok(detail.note.includes('Starting at $'+price));
 }
 assert.equal(dom.window.document.querySelectorAll('.nr-security-card').length,4);
 assert.match(dom.window.document.querySelector('.nr-security-coming').textContent,/Camera sales and installation bookings are not available/);
 }finally{dom.window.close();}
});
