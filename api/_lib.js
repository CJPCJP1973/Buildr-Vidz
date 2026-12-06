const 
async function submit(model,body){
  if(!process.env.FAL_KEY||!model)throw new Error('FAL_KEY or FAL_MODEL is not set in Vercel');
  const r=await fetch('https://queue.fal.run/'+model,{method:'POST',headers:H,body:JSON.stringify(body)});
  const txt=await r.text();let j={};try{j=JSON.parse(txt)}catch{}
  if(!r.ok)throw new Error('fal '+r.status+': '+(typeof j.detail==='string'?j.detail:JSON.stringify(j.detail||txt)).slice(0,200));
  return j;}
const sb=createClient(process.env.SUPABASE_URL||'http://missing.invalid',process.env.SUPABASE_SERVICE_ROLE_KEY||'missing');
const H={Authorization:'Key '+process.env.FAL_KEY,'Content-Type':'application/json'};
async function user(req){const t=(req.headers.authorization||'').replace('Bearer ','');
  if(!t){req.authErr='No token sent';return null;}
  if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY){req.authErr='Server env vars SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are missing';return null;}
  const {data,error}=await sb.auth.getUser(t);if(error){req.authErr=error.message;return null;}return data.user;}
async function submit(model,body){const r=await fetch('https://queue.fal.run/'+model,{method:'POST',headers:H,body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.detail||'Provider error');return j;}
const get=async u=>(await fetch(u,{headers:H})).json();
module.exports={sb,user,submit,get,H};