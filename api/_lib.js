const {createClient}=require('@supabase/supabase-js');
const sb=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
const H={Authorization:'Key '+process.env.FAL_KEY,'Content-Type':'application/json'};
async function user(req){const t=(req.headers.authorization||'').replace('Bearer ','');if(!t)return null;const {data}=await sb.auth.getUser(t);return data?.user||null;}
async function submit(model,body){const r=await fetch('https://queue.fal.run/'+model,{method:'POST',headers:H,body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.detail||'Provider error');return j;}
const get=async u=>(await fetch(u,{headers:H})).json();
module.exports={sb,user,submit,get,H};
