const {sb,user}=require('./_lib');
module.exports=async(req,res)=>{
  const u=await user(req);if(!u)return res.status(401).end();
  const key=(req.body?.license_key||'').trim();if(!key)return res.status(400).json({error:'Enter a license key'});
  const r=await fetch('https://api.gumroad.com/v2/licenses/verify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({product_id:process.env.GUMROAD_PRODUCT_ID,license_key:key,increment_uses_count:'false'})});
  const j=await r.json().catch(()=>({}));const p=j.purchase||{};
  if(!j.success||p.refunded||p.chargebacked||p.disputed||p.subscription_cancelled_at||p.subscription_ended_at||p.subscription_failed_at)
    return res.status(400).json({error:'Invalid or inactive license key'});
  const {error}=await sb.from('profiles').update({pro:true,license_key:key}).eq('id',u.id); // unique column: one key, one account
  if(error)return res.status(409).json({error:'This key is already used on another account'});
  res.json({ok:true});
};
