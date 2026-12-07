const {sb,user,submit}=require('./_lib');
module.exports=async(req,res)=>{
  try{
    if(req.method!=='POST')return res.status(405).json({error:'POST only'});
    const u=await user(req);if(!u)return res.status(401).json({error:'Auth failed: '+(req.authErr||'unknown')});
    const {image_url,prompt,style,form,duration}=req.body||{};
    if(!image_url||!prompt)return res.status(400).json({error:'Image and prompt are required'});
    if(!process.env.FAL_KEY||!process.env.FAL_MODEL)return res.status(500).json({error:'FAL_KEY or FAL_MODEL is missing in Vercel'});
    const {data:p}=await sb.from('profiles').select('pro').eq('id',u.id).maybeSingle();
    const {count}=await sb.from('generations').select('*',{count:'exact',head:true}).eq('user_id',u.id);
    const want=Math.min(30,Math.max(5,parseInt(duration)||5));
    if(!p?.pro&&count>=5)return res.status(402).json({error:"You've used your 5 free clips"});
    if(!p?.pro&&want>10)return res.status(402).json({error:'Long form is a Pro feature'});
    const cap=parseInt(process.env.MODEL_MAX_SEC)||10,sec=Math.min(want,cap),segs=Math.ceil(want/sec);
    const j=await submit(process.env.FAL_MODEL,{image_url,prompt:`${style} style, ${form} form. ${prompt}`,duration:String(sec)});
    const {data,error}=await sb.from('generations').insert({user_id:u.id,prompt,style,form,duration:segs*sec,image_url,seg_sec:sec,segments_total:segs,stage:'seg',seg_urls:[],status_url:j.status_url,response_url:j.response_url}).select().single();
    if(error)return res.status(500).json({error:'Database: '+error.message});
    res.json(data);
  }catch(e){res.status(500).json({error:'Server: '+(e.message||String(e))});}
};