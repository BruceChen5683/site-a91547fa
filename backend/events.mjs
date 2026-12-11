const pages = new Set(['/', '/about/', '/contact/', '/privacy/', '/terms/', '/cookies/']);
const names = new Set(['page_view','task_start','task_complete','export','cta_click']);
export async function recordEvent(req, env) {
  if (req.method !== 'POST') return new Response(null,{status:405});
  const origin=req.headers.get('origin');
  if(origin && origin!==new URL(req.url).origin) return new Response(null,{status:403});
  if(req.headers.get('dnt')==='1'||req.headers.get('sec-gpc')==='1') return new Response(null,{status:204});
  const raw=await req.text();
  if(raw.length>4096) return new Response(null,{status:413});
  let data; try { data=JSON.parse(raw); } catch { return new Response(null,{status:400}); }
  if(!names.has(data?.name)||!pages.has(data.path)) return new Response(null,{status:400});
  const props=data.name==='page_view' && data.props?.entrance===true ? {entrance:true} : {};
  await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,unixepoch(),?)').bind('evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16),data.name,data.path,JSON.stringify(props),'').run();
  return new Response(null,{status:204});
}
