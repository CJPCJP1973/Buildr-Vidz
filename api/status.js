// Each poll advances one step: segment -> (extract last frame -> next segment)* -> merge -> done
const {sb,user,submit,get,H}=require('./_lib');
const MERGE=process.env.MERGE_MODEL||'fal-ai/ffmpeg-api/merge-videos';
const save=async(id,f)=>(await sb.from('generations').update(f).eq('id',id).select().single()).data;
module.exports=async(req,res)=>{
  const u=await user(req);if(!u)return res.status(401).end();
  const {data:g}=await sb.from('generations').select('*').eq('id',req.query.id).eq('user_id',u.id).single();
  if(!g)return res.status(404).end();
  if(g.status!=='pending')return res.json(g);
  try{
    const s=await get(g.status_url);
    if(s.status==='FAILED'||s.error)return res.json(await save(g.id,{status:'failed'}));
    if(s.status!=='COMPLETED')return res.json(g);
    const out=await get(g.response_url);
    if(g.stage==='merge'){const v=out.video?.url;return res.json(await save(g.id,v?{status:'done',video_url:v}:{status:'failed'}));}
    const url=out.video?.url;if(!url)return res.json(await save(g.id,{status:'failed'}));
    const segs=[...(g.seg_urls||[]),url];
    if(segs.length>=g.segments_total){
      if(segs.length===1)return res.json(await save(g.id,{status:'done',video_url:url,seg_urls:segs}));
      const j=await submit(MERGE,{video_urls:segs});
      return res.json(await save(g.id,{stage:'merge',seg_urls:segs,status_url:j.status_url,response_url:j.response_url}));
    }
    const fr=await (await fetch('https://fal.run/fal-ai/ffmpeg-api/extract-frame',{method:'POST',headers:H,body:JSON.stringify({video_url:url,frame_type:'last'})})).json();
    const img=fr.images?.[0]?.url;if(!img)return res.json(await save(g.id,{status:'failed'}));
    const j=await submit(process.env.FAL_MODEL,{image_url:img,prompt:`${g.style} style, ${g.form} form. Continue the shot. ${g.prompt}`,duration:String(g.seg_sec)});
    res.json(await save(g.id,{seg_urls:segs,status_url:j.status_url,response_url:j.response_url}));
  }catch(e){res.json(await save(g.id,{status:'failed'}));}
};
