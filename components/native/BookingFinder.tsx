'use client';
import {useState,useRef} from 'react';
import {ToolFrame, Fields, Field, PrimaryAction} from '../Layout';
import {track} from '../../lib/shipsite-events';
import {hospitals} from '../../lib/hospitals';
import type {UiStrings} from '../../lib/ui-strings';
export function BookingFinder({t}:{t:UiStrings}){
 const [city,setCity]=useState(''),[id,setId]=useState(''),[notice,notify]=useState('');
 const txt=useRef<HTMLTextAreaElement>(null);
 const matches=hospitals.filter(h=>h.city===city), h=matches.find(r=>r.id===id);
 const text=h?`${h.city} | ${h.name}\n${h.contact}\n\n${t.questionEn}\n\n${t.fallback}: ${h.backup}\n${t.checked}: 2026-12-11\n${h.source}`:'';
 async function copy(){if(!h){document.getElementById(city?'channel':'city')?.focus();return;}try{await navigator.clipboard.writeText(text);track('export');notify(t.copied);}catch{txt.current?.focus();txt.current?.select();let copied=false;try{copied=document.execCommand('copy');}catch{/* Keep the text selected for manual copying. */}if(copied)track('export');notify(copied?t.copied:t.manualCopy);}}
 return <div data-capability="booking-finder" data-operation="booking-finder" data-state={h?'success':'idle'}><ToolFrame id="booking-finder" state={h?'success':'idle'} label={t.finderTitle} input={<><h2>{t.finderTitle}</h2><Fields><Field label={t.cityLabel} htmlFor="city"><select id="city" data-tool-input="city" value={city} onChange={e=>{if(e.target.value)track('task_start');setCity(e.target.value);setId('');notify('');}}><option value="">{t.cityEmpty}</option>{[...new Set(hospitals.map(r=>r.city))].map(c=><option key={c}>{c}</option>)}</select></Field>{city&&<Field label={t.channelLabel} htmlFor="channel"><select id="channel" data-tool-input="channel" value={id} onChange={e=>{if(e.target.value)track('task_complete');setId(e.target.value);notify('');}}><option value="">{t.channelEmpty}</option>{matches.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>}</Fields><PrimaryAction aria-disabled={!h} onClick={copy} data-tool-run="booking-finder" data-jtbd-action="booking-finder">{!city?t.needCity:!h?t.needChannel:t.copyList}</PrimaryAction>{notice&&<p role="status">{notice}</p>}</>} result={h?<article key={h.id} data-tool-output="booking-finder" data-state="ready" className="contact-slip"><h3>{h.name}</h3><p>{h.purpose}</p><a href={h.href}>{h.contact}</a><p>{t.fallback}: {h.phone?<a href={h.phone}>{h.backup}</a>:h.backup}</p><p className="provenance"><a href={h.source}>{t.official}</a> · {t.checked} <time>2026-12-11</time></p><label htmlFor="questions">{t.checklist}</label><textarea ref={txt} id="questions" value={text} readOnly rows={5}/></article>:undefined}/></div>
}
