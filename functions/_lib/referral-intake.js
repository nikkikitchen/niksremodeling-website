export class IntakeError extends Error {
 constructor(message,status=400){super(message);this.status=status;}
}
const bad=(message,status)=>{throw new IntakeError(message,status);};
export function validateEnquiry(input){
 if(!input||typeof input!=='object'||Array.isArray(input))bad('Invalid request.');
 const read=(key,max,required=false)=>{
  const v=input[key]??'';
  if(typeof v!=='string'||v.length>max)bad('Check '+key+'.');
  const s=v.trim();if(required&&!s)bad('Enter '+key+'.');return s;
 };
 const requestKey=read('requestKey',36,true);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestKey))bad('Invalid submission reference.');
 const name=read('name',90,true), phone=read('phone',30),email=read('email',254),town=read('town',100,true),zip=read('zip',5),details=read('details',3000,true);
 if(name.length<2||details.length<5||(!phone&&!email))bad('Enter your name, phone or email, town and project details.');
 if(phone&&(!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))bad('Check your phone number.');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))bad('Check your email address.');
 if(zip&&!/^\d{5}$/.test(zip))bad('Enter a five-digit ZIP code.');
 if(input.contactConsent!==true||typeof input.sharingConsent!=='boolean')bad('Confirm contact permission and choose whether sharing is allowed.');
 return {requestKey:requestKey.toLowerCase(),name,phone,email,town,zip,details,contactConsent:true,sharingConsent:input.sharingConsent};
}
export async function saveEnquiry(db,input){
 const data=validateEnquiry(input);
 const {requestKey,...payload}=data;
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)))),x=>x.toString(16).padStart(2,'0')).join('');
 // D1 batches execute atomically. A retry with the same key cannot add a second enquiry or notice.
 const id=crypto.randomUUID();
 await db.batch([
  db.prepare('INSERT INTO referral_enquiries(id,request_key,fingerprint,customer_name,phone,email,town,zip,details,contact_consent,sharing_consent) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(request_key) DO NOTHING').bind(id,requestKey,hash,data.name,data.phone,data.email,data.town,data.zip,data.details,1,data.sharingConsent?1:0),
  db.prepare('INSERT INTO referral_owner_notices(enquiry_id) SELECT id FROM referral_enquiries WHERE request_key=? AND fingerprint=? ON CONFLICT(enquiry_id) DO NOTHING').bind(requestKey,hash)
 ]);
 const row=await db.prepare('SELECT id,fingerprint FROM referral_enquiries WHERE request_key=?').bind(requestKey).first();
 if(!row)bad('Request could not be saved. Try again.',503);
 if(row.fingerprint!==hash)bad('This reference belongs to a different request. Start a new request.',409);
 return {reference:row.id,message:'Your request has been received for review. No appointment is confirmed.'};
}
