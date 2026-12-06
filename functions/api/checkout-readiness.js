import {transactionRecordsReady} from '../_lib/transaction-schema.js';
import {square} from '../_lib/commerce.js';

// Read-only launch diagnostics: never return tokens, identifiers, location
// IDs, catalog IDs, exact secret names or raw processor errors.
export async function onRequestGet({request,env={}}) {
 const zip=new URL(request.url).searchParams.get('zip')||'';
 const hasZip=/^\d{5}$/.test(zip);
 const paymentTokenPresent=!!(env.SQUARE_ACCESS_TOKEN||env.TOKEN);
 const paymentLocationPresent=!!env.SQUARE_LOCATION_ID;
 const paymentConfigured=paymentTokenPresent&&paymentLocationPresent;
 const taxConfigured=!!env.ZIPTAX_API_KEY;
 const freightConfigured=!!(env.CJ_API_KEY||env.CJ_ACCESS_TOKEN);
 const destinationConfigured=hasZip;
 let paymentActive=false,taxActive=false;
 if(paymentConfigured){
  try{
   const data=await square(env,'/v2/locations/'+encodeURIComponent(env.SQUARE_LOCATION_ID));
   paymentActive=data.location?.status==='ACTIVE'&&data.location.currency==='USD'&&
    !!data.location.capabilities?.includes('CREDIT_CARD_PROCESSING');
  }catch{}
 }
 // Destination tax is calculated per verified address, then Square validates the exact order total.
 taxActive=taxConfigured;
 const recordingReady=await transactionRecordsReady(env);
 const notificationsConfigured=!!(env.SQUARE_WEBHOOK_SIGNATURE_KEY&&env.SQUARE_WEBHOOK_URL);
 const ready=recordingReady&&notificationsConfigured&&paymentActive&&taxActive&&freightConfigured&&destinationConfigured;
 const checks={paymentProcessor:paymentActive?'ready':!paymentTokenPresent?'credentials missing':!paymentLocationPresent?'location ID missing':'location not verified',
  salesTax:taxActive?'configured; address verification required':'needs setup',
  orderRecording:recordingReady?'ready':'needs record initialization',
  paymentNotifications:notificationsConfigured?'configured; delivery verification required':'needs setup',
  ownerReview:env.OWNER_ACCESS_DOMAIN&&env.OWNER_ACCESS_AUD&&env.OWNER_EMAILS?'configured; sign-in verification required':'needs owner access setup',
  supplier:freightConfigured?'configured':'needs setup',
  destination:!hasZip?'enter ZIP':'eligible for shipping quote'};
 return Response.json({checkoutReadyForVerification:ready,checkoutPaused:false,configurationReadyForTesting:ready,
  paymentEnvironment:env.SQUARE_ENVIRONMENT==='sandbox'?'sandbox':!env.SQUARE_ENVIRONMENT||env.SQUARE_ENVIRONMENT==='production'?'production':'invalid',
  checks:{...checks,onlinePurchases:'verification required'},
  note:'Configuration checks do not verify any transaction. Sandbox acceptance is still required. Online payment is available only for a single retail item after US stock, delivered shipping, exact destination-address tax and Square total are reverified. Projects and unverified orders remain quote-only.'},
  {headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
