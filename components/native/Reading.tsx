import type {PageSection} from '../../lib/content';
import {HospitalShortcut} from './BookingFinder';
export function Inline({text}:{text:string}) {
 return <>{text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).map((part,i)=>{
  const link=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if(link?.[2]==='/#booking-finder:beijing-pumch') return <span className="block" key={i}><HospitalShortcut channel="beijing-pumch" label={link[1]}/></span>;
  if(link) return <a key={i} href={link[2]}>{link[1]}</a>;
  if(part.startsWith('**')&&part.endsWith('**')) return <strong key={i}>{part.slice(2,-2)}</strong>;
  return part;
 })}</>;
}
export function CopySection({section:s, grouped=false}:{section:PageSection; grouped?:boolean}){
 const entries = [...(s.steps||[]),...(s.items||[])];
 const compare = grouped && entries.length > 1;
 return <div className={grouped ? "reading-copy ss-flow [&_p]:max-w-prose" : "reading-copy"}>{s.body.split(/\n+/).filter(Boolean).map((p,i)=><p key={i}><Inline text={p}/></p>)}{s.table&&<div className="table-scroll"><table><caption>{s.table.caption}　<time dateTime={s.table.lastCheckedAt}>{s.table.lastCheckedAt}</time></caption><thead><tr>{s.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{s.table.rows.map((r,i)=><tr key={i}>{r.cells.map((v,j)=><td key={j}>{j===1&&r.sourceUrl?<a href={r.sourceUrl}>{v}</a>:v}</td>)}</tr>)}</tbody></table></div>}{compare ? <div className="ss-scroll"><table aria-label={s.title}><tbody>
 {entries.map(v=><tr key={v.title} className="max-sm:grid"><th scope="row" className="lg:whitespace-nowrap">{v.title}</th><td>{s.id==='contact-checklist' ? <div className="ss-flow">{v.body.split(/\n\n+|\s+(?=“Hello,)/).map((part,i)=>part.startsWith('“') ? <figure key={i}><blockquote className="max-w-prose"><Inline text={part}/></blockquote></figure> : <p key={i}><Inline text={part}/></p>)}</div> : <Inline text={v.body}/>}</td></tr>)}
 </tbody></table></div> : entries.map(v=><div key={v.title}><h3>{v.title}</h3>{v.body.split(/\n\n+/).map((paragraph,i)=><p key={i}><Inline text={paragraph}/></p>)}</div>)}</div>}

export function PolicyTable({sections,label}:{sections:PageSection[];label:string}) {
 return <div className="ss-scroll"><table aria-label={label}><tbody>
  {sections.map(s=><tr id={s.id} key={s.id} className="max-sm:grid">
   <th scope="row" className="sm:whitespace-nowrap">{s.title}</th>
   <td><Inline text={s.body}/></td>
  </tr>)}
 </tbody></table></div>;
}
