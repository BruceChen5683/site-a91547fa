'use client';
import {useState,useRef} from 'react';
import {ToolFrame, Fields, Field, PrimaryAction} from '../Layout';
import {hospitals} from '../../lib/hospitals';

export function BookingFinder(){
 const [city,setCity]=useState(''),[id,setId]=useState(''),[notice,notify]=useState('');
 const txt=useRef<HTMLTextAreaElement>(null);
 const matches=hospitals.filter(h=>h.city===city), h=matches.find(r=>r.id===id);
 const t={finderTitle:'Find a hospital contact',cityLabel:'City',cityEmpty:'Choose a city',channelLabel:'Hospital',channelEmpty:'Choose a hospital',needCity:'Choose a city first',needChannel:'Choose a hospital first',copyList:'Copy inquiry checklist',copied:'Checklist copied.',manualCopy:'Select and copy the checklist below.',fallback:'Backup contact',official:'Hospital source',checked:'Page checked',checklist:'English inquiry checklist'};
 const text=h?`Hello, I’m planning a visit to ${h.city} and would like to arrange a first outpatient appointment at ${h.name}. Please reply by email; I’m unable to take international calls.

Could you tell me whether I can book before arriving in China, which department to contact and what records to prepare? Is English-language assistance available?

If this is not the right office, how can I reach the appointment team? Thank you.`:'';
 async function copy(){if(!h){document.getElementById(city?'channel':'city')?.focus();return;}try{await navigator.clipboard.writeText(text);notify(t.copied);}catch{txt.current?.focus();txt.current?.select();let copied=false;try{copied=document.execCommand('copy');}catch{/* Keep the text selected for manual copying. */}notify(copied?t.copied:t.manualCopy);}}
 return <div data-capability="booking-finder" data-operation="booking-finder" data-state={h?'success':'idle'}><ToolFrame id="booking-finder" state={h?'success':'idle'} label={t.finderTitle} input={<><h2>{t.finderTitle}</h2><Fields><Field label={t.cityLabel} htmlFor="city"><select id="city" data-tool-input="city" value={city} onChange={e=>{setCity(e.target.value);setId(hospitals.find(r=>r.city===e.target.value)?.id??'');notify('');}}><option value="">{t.cityEmpty}</option>{[...new Set(hospitals.map(r=>r.city))].map(c=><option key={c}>{c}</option>)}</select></Field>{city&&<Field label={t.channelLabel} htmlFor="channel"><select id="channel" data-tool-input="channel" value={id} onChange={e=>{setId(e.target.value);notify('');}}>{matches.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>}</Fields><PrimaryAction aria-disabled={!h} onClick={copy} data-tool-run="booking-finder" data-jtbd-action="booking-finder">{!city?t.needCity:!h?t.needChannel:t.copyList}</PrimaryAction>{notice&&<p role="status">{notice}</p>}</>} result={h?<article key={h.id} data-tool-output="booking-finder" data-state="ready" className="contact-slip"><h3>{h.name}</h3><p>{h.purpose}</p><a href={h.href}>{h.contact}</a><p>{t.fallback}: {h.phone?<a href={h.phone}>{h.backup}</a>:h.backup}</p><p className="provenance"><a href={h.source}>{t.official}</a>　{t.checked} <time>2026-12-11</time></p><label htmlFor="questions">{t.checklist}</label><textarea ref={txt} id="questions" value={text} readOnly rows={5}/></article>:undefined}/></div>
}
