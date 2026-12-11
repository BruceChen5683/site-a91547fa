const names = new Set(['page_view','task_start','task_complete','export','channel_open','checklist_ready','followup_report','task_issue','task_error']);
const keys = new Set(['entrance','referrer','utm_source','probe','attempt_id','city','channel','kind','reason','format','outcome','tool']);
const hex = bytes => Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
export async function events(req,env){
  const reply = status => new Response(null,{status,headers:{'cache-control':'no-store'}});
  if(req.method!=='POST') return reply(405);
  if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin) return reply(403);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json') return reply(415);
  if(!req.body) return reply(400);
  const reader=req.body.getReader(), bytes=new Uint8Array(4096); let size=0,data;
  try {while(true){const {done,value}=await reader.read(); if(done) break; if(size+value.length>bytes.length){await reader.cancel();return reply(413);}bytes.set(value,size);size+=value.length;}data=JSON.parse(new TextDecoder().decode(bytes.subarray(0,size)));} catch{return reply(400);}
  if(!names.has(data?.name)||typeof data.path!=='string'||!/^\/(?!\/)[\w/-]{0,255}$/.test(data.path)) return reply(400);
  const props={}; for(const [key,val] of Object.entries(data.props||{})) if(keys.has(key)&&(typeof val==='boolean'||typeof val==='number'||(typeof val==='string'&&/^[\w.:-]{1,100}$/.test(val)))) props[key]=val;
  const bucket=Math.floor(Date.now()/60000);
  const visitor=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(bucket+':'+((env.SHIPSITE_ENVIRONMENT==='preview' && req.headers.get('x-shipsite-qa-visit')) || req.headers.get('cf-connecting-ip') || 'local')))));
  try {
    const limit=await env.DB.prepare('INSERT INTO event_limits(source,minute,count) VALUES(?,?,1) ON CONFLICT(source) DO UPDATE SET count=count+1 RETURNING count').bind(visitor,bucket).first();
    if(limit.count>120)return reply(429);
    await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind('evt_'+hex(crypto.getRandomValues(new Uint8Array(8))),data.name,data.path,JSON.stringify(props),new Date().toISOString(),'').run();return reply(204);
  }catch{return reply(503);}
}
