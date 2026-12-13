import type {PageSection} from '../../lib/content';
export function Inline({text}:{text:string}) {
 return <>{text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).map((part,i)=>{
  const link=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if(link) return <a key={i} href={link[2]}>{link[1]}</a>;
  if(part.startsWith('**')&&part.endsWith('**')) return <strong key={i}>{part.slice(2,-2)}</strong>;
  return part;
 })}</>;
}
export function CopySection({section:s, grouped=false}:{section:PageSection; grouped?:boolean}){
 const items = [...(s.steps||[]),...(s.items||[])].map(v=><div key={v.title}><h3>{v.title}</h3>{v.body.split(/\n\n+/).map((paragraph,i)=><p key={i}><Inline text={paragraph}/></p>)}</div>);
 return <div className="reading-copy">{s.body.split(/\n+/).filter(Boolean).map((p,i)=><p key={i}><Inline text={p}/></p>)}{s.table&&<div className="table-scroll"><table><caption>{s.table.caption}　<time dateTime={s.table.lastCheckedAt}>{s.table.lastCheckedAt}</time></caption><thead><tr>{s.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{s.table.rows.map((r,i)=><tr key={i}>{r.cells.map((v,j)=><td key={j}>{j===1&&r.sourceUrl?<a href={r.sourceUrl}>{v}</a>:v}</td>)}</tr>)}</tbody></table></div>}{grouped && items.length ? <div className="ss-set"><div className="ss-points" data-columns="2">{items}</div></div> : items}</div>}
