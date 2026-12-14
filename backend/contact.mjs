const topics = new Set(['broken_link', 'missing_channel', 'privacy']);
function reply(status, body, extra = {}) {
  return Response.json(body, {status, headers: {'Cache-Control':'no-store', ...extra}});
}
async function readMessage(req) {
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json' || !req.body || Number(req.headers.get('content-length')) > 8192) throw Error();
  const reader=req.body.getReader(), buf=new Uint8Array(8192);
  let pos=0;
  try { while(true) { const {done,value}=await reader.read(); if(done)break; if(pos+value.length>buf.length){await reader.cancel();throw Error();}buf.set(value,pos);pos+=value.length; } } finally {reader.releaseLock();}
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,pos)));
  if(!data || Object.keys(data).some(k=>!['topic','message','email','name'].includes(k)) || !topics.has(data.topic) || typeof data.message!=='string') throw Error();
  const message=data.message.trim(); if(!message || message.includes('\0') || [...message].length>1000) throw Error();
  const {email='',name=''}=data;
  if(typeof email!=='string'||email.length>254||(email&&!/^[^\s@]+@[^\s@]+$/.test(email))||typeof name!=='string'||name.length>120) throw Error();
  return {topic:data.topic,message,email,name:name.trim()};
}
export async function contact(req,env){
  if(req.method!=='POST') return reply(405,{error:'method_not_allowed'},{Allow:'POST'});
  if(req.headers.get('origin')!==new URL(req.url).origin) return reply(403,{error:'forbidden_origin'});
  let data;try{data=await readMessage(req);}catch{return reply(400,{error:'invalid_request'});}
  try {
    const now=Math.floor(Date.now()/1000), win=now-now%600;
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(win+':'+(req.headers.get('cf-connecting-ip')||'unknown')));
    const source=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    const db=env.DB;
    // Use a per-request message key, not a visitor identifier. The batch is atomic:
    // only the insert that passed BOTH quotas can increment either counter.
    const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
    const payload=JSON.stringify({name:data.name||'',email:data.email||'',topic:data.topic,message:data.message});
    const insert=db.prepare(`INSERT INTO shipsite_contact_messages(id,path,payload,created_at) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM contact_rate_windows WHERE window_start=? AND ((scope_key=? AND attempts>=5) OR (scope_key='global' AND attempts>=50)))`).bind(id,'/contact/',payload,new Date().toISOString(),win,source);
    const add=key=>db.prepare(`INSERT INTO contact_rate_windows(window_start,scope_key,attempts) SELECT ?,?,1 WHERE EXISTS(SELECT 1 FROM shipsite_contact_messages WHERE id=?) ON CONFLICT(window_start,scope_key) DO UPDATE SET attempts=attempts+1`).bind(win,key,id);
    const [stored]=await db.batch([insert,add('global'),add(source)]);
    return stored.meta.changes===1?reply(201,{ok:true}):reply(429,{error:'rate_limited'},{'Retry-After':String(600-now%600)});
  } catch {return reply(503,{error:'contact_unavailable'});}
}
export function cleanup(db){return db.batch([db.prepare("DELETE FROM shipsite_contact_messages WHERE unixepoch(created_at) < unixepoch()-90*86400"),db.prepare("DELETE FROM contact_rate_windows WHERE window_start+600 <= unixepoch()")]);}
