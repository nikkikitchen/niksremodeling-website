import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {validateEnquiry,saveEnquiry} from '../functions/_lib/referral-intake.js';
import {onRequestGet,onRequestPost} from '../functions/api/referral-intake.js';
const sample=()=>({requestKey:crypto.randomUUID(),name:'TEST Owner',phone:'555-010-0100',town:'Heflin',zip:'36264',details:'TEST repair request',contactConsent:true,sharingConsent:false});
function database(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(readFileSync(new URL('../migrations/0004_referral_intake.sql',import.meta.url),'utf8'));
 const prepare=(sql)=>({bind:(...args)=>({run:()=>sqlite.prepare(sql).run(...args),first:()=>sqlite.prepare(sql).get(...args)})});
 const db={prepare,batch:async statements=>{sqlite.exec('BEGIN');try{const result=statements.map(s=>s.run());sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 return {sqlite,db};
}
test('separate explicit consents; validate input',()=>{
 const s=sample();assert.equal(validateEnquiry(s).sharingConsent,false);
 assert.throws(()=>validateEnquiry({...s,contactConsent:false}));
 assert.throws(()=>validateEnquiry({...s,sharingConsent:undefined}));
 assert.throws(()=>validateEnquiry({...s,phone:'',email:''}));
});
test('same key returns one receipt and one pending notice; changed payload rejected',async()=>{
 const {sqlite,db}=database();try{
  const s=sample();const a=await saveEnquiry(db,s),b=await saveEnquiry(db,s);
  assert.equal(a.reference,b.reference);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_enquiries').get().n,1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_owner_notices').get().n,1);
  await assert.rejects(saveEnquiry(db,{...s,details:'Changed project request'}),{status:409});
  sqlite.exec("UPDATE referral_owner_notices SET status='failed'");
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_enquiries').get().n,1);
  await saveEnquiry(db,s);
  assert.equal(sqlite.prepare('SELECT status FROM referral_owner_notices').get().status,'failed');
 }finally{sqlite.close();}
});
test('rollback if notice storage fails',async()=>{
 const {sqlite,db}=database();try{
 sqlite.exec('DROP TABLE referral_owner_notices');
 await assert.rejects(saveEnquiry(db,sample()));
 assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_enquiries').get().n,0);
 }finally{sqlite.close();}
});
test('public intake disabled unless explicitly enabled',async()=>{
 const response=await onRequestPost({request:new Request('https://example.test/api/referral-intake',{method:'POST'}),env:{}});
 assert.equal(response.status,503);
});

test('direct quote HTTP receipt requires enabled intake, same origin and valid consent',async()=>{
 const {sqlite,db}=database();
 try{
  const env={REFERRAL_INTAKE_ENABLED:'true',BUSINESS_DB:db};
  assert.equal((await onRequestGet({env})).headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await (await onRequestGet({env})).json(),{enabled:true});
  assert.deepEqual(await (await onRequestGet({env:{}})).json(),{enabled:false});
  const sampleData=sample();
  const request=(data,origin='https://example.test')=>new Request('https://example.test/api/referral-intake',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)});
  assert.equal((await onRequestPost({request:request(sampleData,'https://other.test'),env})).status,403);
  assert.equal((await onRequestPost({request:request({...sampleData,contactConsent:false}),env})).status,400);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_enquiries').get().n,0);
  const first=await onRequestPost({request:request(sampleData),env});
  assert.equal(first.status,201);
  const receipt=await first.json();
  assert.ok(receipt.reference);
  const retry=await onRequestPost({request:request(sampleData),env});
  assert.equal(retry.status,201);
  assert.equal((await retry.json()).reference,receipt.reference);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_enquiries').get().n,1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM referral_owner_notices').get().n,1);
  assert.equal(sqlite.prepare('SELECT sharing_consent FROM referral_enquiries').get().sharing_consent,0);
 }finally{sqlite.close();}
});
