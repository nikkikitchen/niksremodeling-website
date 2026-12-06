import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestPost} from '../functions/api/cart-tax.js';
import {destinationSalesTax} from '../functions/_lib/destination-tax.js';

const env={ZIPTAX_API_KEY:'test-only'};
const address={zip:'30117',address:'315 Bradley Street',city:'Carrollton',state:'GA'};
const preview=(extra={})=>onRequestPost({env,request:new Request('https://example.test/api/cart-tax',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zip:'30117',merchandiseCents:10000,...extra})})});
const withReply=async(reply,fn)=>{const original=globalThis.fetch;globalThis.fetch=async()=>reply();try{return await fn();}finally{globalThis.fetch=original;}};

test('tax preview returns only numeric provider status and code on rejected lookup',async()=>{
 await withReply(()=>Response.json({rCode:101,secret:'must not leak'},{status:401}),async()=>{
  const response=await preview();const result=await response.json();
  assert.equal(response.status,503);assert.equal(result.providerHttpStatus,401);assert.equal(result.providerCode,101);assert.equal(result.secret,undefined);
 });
});
test('ZIP preview rejects absent tax rather than interpreting it as zero',async()=>{
 await withReply(()=>Response.json({rCode:100,results:[{taxSales:null}]}),async()=>assert.equal((await preview()).status,503));
});
test('final address tax rejects null and accepts an explicit zero rate',async()=>{
 const payload=rate=>({metadata:{response:{code:100}},addressDetail:{normalizedAddress:'315 Bradley Street, Carrollton, GA 30117'},taxSummaries:[{taxType:'SALES_TAX',rate}],shipping:{taxable:'N'}});
 await withReply(()=>Response.json(payload(null)),async()=>assert.rejects(destinationSalesTax(env,address),/could not be verified/));
 await withReply(()=>Response.json(payload(0)),async()=>assert.equal((await destinationSalesTax(env,address)).rate,0));
});
