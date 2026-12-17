import {IntakeError,saveEnquiry} from '../_lib/referral-intake.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
export function onRequestGet({env}){
 // Advertise direct intake only when the release flag and private database binding are present.
 return json({enabled:env.REFERRAL_INTAKE_ENABLED==='true'&&!!env.BUSINESS_DB});
}
export async function onRequestPost({request,env}){
 // Keep disabled until preview verification, database migration, abuse controls and notification delivery are ready.
 if(env.REFERRAL_INTAKE_ENABLED!=='true'||!env.BUSINESS_DB)return json({error:'Online requests are not available yet. Please call 678-231-4377.'},503);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Start this request from our website.'},403);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return json({error:'Invalid request format.'},415);
 try{
  if(Number(request.headers.get('Content-Length')||0)>20000)return json({error:'Request too large.'},413);
  if(!request.body)return json({error:'Invalid request.'},400);
  const reader=request.body.getReader();const decoder=new TextDecoder();let size=0,raw='';
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>20000){await reader.cancel();return json({error:'Request too large.'},413);}raw+=decoder.decode(value,{stream:true});}
  raw+=decoder.decode();
  let input;try{input=JSON.parse(raw);}catch{return json({error:'Invalid request.'},400);}
  return json(await saveEnquiry(env.BUSINESS_DB,input),201);
 }catch(error){return error instanceof IntakeError?json({error:error.message},error.status):json({error:'Request could not be saved. Please try again or call 678-231-4377.'},503);}
}
