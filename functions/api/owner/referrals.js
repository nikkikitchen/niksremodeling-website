import {ownerRoute,privateJson} from '../../_lib/owner-auth.js';
export const onRequestGet=ownerRoute(async({env})=>{
 const {results}=await env.BUSINESS_DB.prepare(`SELECT e.id,e.customer_name,e.phone,e.email,e.town,e.zip,e.details,e.contact_consent,e.sharing_consent,e.status,e.created_at,n.status AS notice_status
 FROM referral_enquiries e LEFT JOIN referral_owner_notices n ON n.enquiry_id=e.id
 ORDER BY e.created_at DESC LIMIT 100`).all();
 return privateJson({enquiries:results});
});
