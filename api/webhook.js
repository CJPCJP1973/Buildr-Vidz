const Stripe=require('stripe');const {sb}=require('./_lib');
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
module.exports=async(req,res)=>{
  const raw=await new Promise(r=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>r(Buffer.concat(c)));});
  let e;try{e=stripe.webhooks.constructEvent(raw,req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET);}catch{return res.status(400).end();}
  const o=e.data.object;
  if(e.type==='checkout.session.completed')await sb.from('profiles').update({pro:true,stripe_customer:o.customer}).eq('id',o.client_reference_id);
  if(e.type==='customer.subscription.deleted')await sb.from('profiles').update({pro:false}).eq('stripe_customer',o.customer);
  res.json({ok:true});
};
module.exports.config={api:{bodyParser:false}};
