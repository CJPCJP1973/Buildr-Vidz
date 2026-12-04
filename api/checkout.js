const Stripe=require('stripe');const {sb,user}=require('./_lib');
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
module.exports=async(req,res)=>{
  const u=await user(req);if(!u)return res.status(401).end();
  const s=await stripe.checkout.sessions.create({mode:'subscription',line_items:[{price:process.env.STRIPE_PRICE_ID,quantity:1}],
    client_reference_id:u.id,customer_email:u.email,success_url:process.env.APP_URL+'/?upgraded=1',cancel_url:process.env.APP_URL});
  res.json({url:s.url});
};
