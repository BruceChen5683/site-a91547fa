'use client';
import {useEffect, useRef, useState} from 'react';
import {ToolFrame, Fields, Field} from '../Layout';
import {track} from '../../lib/shipsite-events';
import {cities, hospitals, findBookingContacts} from '../../lib/hospitals';
import type {UiStrings} from '../../lib/ui-strings';

export function BookingFinder({t}:{t:UiStrings}) {
  const [city,setCity]=useState(''), [id,setId]=useState('');
  const [submitted,submit]=useState(false), [notice,notify]=useState('');
  const [draft,setDraft]=useState<string|null>(null);
  const txt=useRef<HTMLTextAreaElement>(null);
  const revision=useRef(0);
  const {matches,hospital:h,checklist,error}=findBookingContacts(city,id,t);
  const text=draft??checklist;
  const state=h || (submitted && !error) ? 'success' : submitted ? 'error' : 'idle';

  function edit(value:string|null){
    revision.current++;
    setDraft(value);
    notify('');
  }
  function changeChannel(channel:string){
    edit(null);
    setId(channel);
    submit(false);
    const record=hospitals.find(row=>row.id===channel);
    if(!record)return;
    if(cities[city]!==record.city){
      const key=Object.keys(cities).find(value=>cities[value]===record.city);
      if(!key)return;
      track('task_start');
      setCity(key);
    }
    track('task_complete');
  }
  useEffect(()=>{
    function preset(event:Event){
      changeChannel((event as CustomEvent<string>).detail);
      requestAnimationFrame(()=>{
        document.getElementById('channel')?.focus({preventScroll:true});
        document.getElementById('booking-finder')?.scrollIntoView({block:'start'});
      });
    }
    window.addEventListener('find-hospital',preset);
    return ()=>window.removeEventListener('find-hospital',preset);
  },[city]);
  async function copy(){
    const version=revision.current;
    let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true;}
    catch{
      if(version!==revision.current)return;
      txt.current?.focus();txt.current?.select();
      try{copied=document.execCommand('copy');}catch{/* Leave selected for manual copying. */}
    }
    if(copied)track('export');
    if(version===revision.current)notify(copied?t.copied:t.manualCopy);
  }

  const input=<form className="ss-flow" name="booking-finder" aria-labelledby="finder-title" noValidate onSubmit={event=>{
    event.preventDefault();submit(true);
    if(error)event.currentTarget.querySelector<HTMLElement>(city?'select':'input')?.focus();
  }}>
    <h2 id="finder-title">{t.finderTitle}</h2>
    <Fields>
      <fieldset className="city-options" id="city">
        <legend>{t.cityLabel}</legend>
        {Object.entries(cities).map(([value,label])=><label key={value}>
          <input type="radio" name="city" required data-tool-input="city" value={value} checked={city===value}
            onChange={()=>{track('task_start');setCity(value);changeChannel('');}}/>{label}
        </label>)}
      </fieldset>
      <Field label={t.channelLabel} htmlFor="channel">
        <select id="channel" name="channel" data-tool-input="channel" value={id} onChange={e=>changeChannel(e.target.value)}>
          <option value="">{t.channelEmpty} (optional)</option>
          {(city?matches:hospitals).map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Field>
    </Fields>
    <button className="ss-primary" type="submit" data-tool-run="booking-finder" data-jtbd-action="booking-finder">Find contacts</button>
    {submitted && error && <p role="alert">{error}</p>}
  </form>;

  const result=h?<article key={h.id} data-tool-output="booking-finder" data-state="ready" className="contact-slip">
    <h3>{h.name}</h3><p>{h.purpose}</p><a href={h.href}>{h.contact}</a>
    <p>{t.fallback}: {h.phone?<a href={h.phone}>{h.backup}</a>:h.backup}</p>
    <p className="provenance"><a href={h.source}>{t.official}</a> · {t.checked} <time>2026-12-11</time></p>
    <label htmlFor="questions">{t.checklist}</label>
    <textarea ref={txt} id="questions" value={text} onChange={e=>edit(e.target.value)} rows={4}/>
    <button type="button" className="copy-list" onClick={copy}>{t.copyList}</button>
    {notice&&<p role="status">{notice}</p>}
  </article>:submitted&&!error?<article className="contact-slip" data-tool-output="booking-finder" data-state="ready" aria-live="polite">
    <h3>{cities[city]} hospital contacts</h3>
    {matches.map(record=><section key={record.id}>
      <h4>{record.name}</h4><p>{record.purpose}</p><a href={record.href}>{record.contact}</a>
    </section>)}
    <p>Choose a hospital contact above for the inquiry checklist.</p>
  </article>:undefined;
  return <div data-capability="booking-finder" data-operation="booking-finder" data-state={state}>
    <ToolFrame id="booking-finder" label={t.finderTitle} state={state} error={submitted?error:undefined} input={input} result={result}/>
  </div>;
}

export function HospitalShortcut({channel,label}:{channel:string;label:string}){
  return <button type="button" className="copy-list" onClick={()=>window.dispatchEvent(new CustomEvent('find-hospital',{detail:channel}))}>{label}</button>;
}
