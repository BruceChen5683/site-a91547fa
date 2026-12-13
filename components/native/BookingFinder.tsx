'use client';
import {useRef, useState} from 'react';
import {ToolFrame, Fields, Field} from '../Layout';
import {track} from '../../lib/shipsite-events';
import {booking,lookupContacts} from '../../lib/booking-capability';
import type {CapabilityResult} from '../../lib/capability-runtime';
import {cities, hospitals} from '../../lib/hospitals';
import type {UiStrings} from '../../lib/ui-strings';

export function BookingFinder({t}:{t:UiStrings}) {
  const [city,setCity]=useState(''), [id,setId]=useState('');
  const [resultData,setResult]=useState<CapabilityResult>();
  const [notice,notify]=useState('');
  const [draft,setDraft]=useState<string|null>(null);
  const txt=useRef<HTMLTextAreaElement>(null);
  const revision=useRef(0);
  const options=city?hospitals.filter(row=>row.city===cities[city]):hospitals;
  const matches=hospitals.filter(row=>resultData?.table?.rows.some(item=>item.recordKey===row.id));
  const h=id?matches[0]:undefined;
  const text=draft??resultData?.text??'';
  const bilingual=text+'\n\n'+t.hospitalTranslation;
  const state=resultData?.status==='empty'?'error':resultData?.status??'idle';
  const error=state==='error'?(resultData?.message??booking.states.empty):undefined;
  const controls=useRef<HTMLFormElement>(null);

  async function lookup(selectedCity:string,channel:string){
    const version=revision.current;
    const response=await lookupContacts(selectedCity,channel);
    if(version!==revision.current)return;
    setResult(response);
    if(response.status==='error')controls.current?.querySelector<HTMLElement>(selectedCity?'select':'input')?.focus();
    else if(response.status==='success' && h?.id!==channel)track('task_complete');
  }

  function edit(value:string|null){
    revision.current++;
    setDraft(value);
    notify('');
  }
  function changeChannel(channel:string){
    edit(null);
    setId(channel);
    setResult(undefined);
    const record=options.find(row=>row.id===channel);
    if(!record)return;
    if(!city){
      const key=Object.keys(cities).find(value=>cities[value]===record.city);
      if(!key)return;
      track('task_start');
      setCity(key);
      void lookup(key,channel);
      return;
    }
    void lookup(city,channel);
  }
  async function copy(){
    const version=revision.current;
    let copied=false;
    try{await navigator.clipboard.writeText(bilingual);copied=true;}
    catch{
      if(version!==revision.current)return;
      const field=txt.current;
      if(!field)return;
      field.value=bilingual;
      field.focus();field.select();
      try{copied=document.execCommand('copy');}catch{/* The download still contains both languages. */}
      field.value=text;
      if(!copied)field.select();
    }
    if(copied)track('export');
    if(version===revision.current)notify(copied?t.copied:t.manualCopy);
  }

  const input=<form ref={controls} noValidate aria-labelledby="finder-title" aria-controls="booking-results"
    onSubmit={event=>{event.preventDefault();void lookup(city,id);}}>
    <h2 id="finder-title">{t.finderTitle}</h2>
    <Fields>
      <fieldset className="city-options" id="city">
        <legend>{t.cityLabel}</legend>
        {Object.entries(cities).map(([value,label])=><label key={value}>
          <input type="radio" name="city" required aria-invalid={!!error&&!city} aria-describedby={error&&!city?"booking-error":undefined} data-tool-input="city" value={value} checked={city===value}
            onChange={()=>{track('task_start');setCity(value);changeChannel('');void lookup(value,'');}}/>{label}
        </label>)}
      </fieldset>
      <Field label={t.channelLabel} htmlFor="channel">
        <select id="channel" name="channel" aria-invalid={!!error&&!!city} aria-describedby={error&&city?"booking-error":undefined} data-tool-input="channel" value={id} onChange={e=>changeChannel(e.target.value)}>
          <option value="">{t.channelEmpty} (optional)</option>
          {options.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Field>
    </Fields>
    <button className="ss-primary" type="submit" aria-controls="booking-results" data-tool-run="booking-finder" data-jtbd-action="booking-finder">Find contacts</button>
    {error && <p id="booking-error" role="alert">{error}</p>}
  </form>;

  const result=<section id="booking-results" aria-label="Hospital contacts" aria-live="polite"
    data-tool-output={state==='success'?booking.id:undefined} data-state={state==='success'?'ready':state}>
    {h?<article key={h.id} className="contact-slip">
    <h3>{h.name}</h3><p>{h.purpose}</p><a href={h.href}>{h.contact}</a>
    <p>{t.fallback}: {h.phone?<a href={h.phone}>{h.backup}</a>:h.backup}</p>
    <p className="provenance"><a href={h.source}>{t.official}</a> · {t.checked} <time>{resultData?.table?.lastCheckedAt}</time></p>
    <label htmlFor="questions">{t.checklist}</label>
    <textarea ref={txt} id="questions" value={text} onChange={e=>edit(e.target.value)} rows={4}/>
    <p>Copy or download includes a Chinese translation of the standard questions.</p>
    <button type="button" className="copy-list" onClick={copy}>{t.copyList}</button>
    <p><a data-shipsite-export="txt" download={`${h.id}-inquiry.txt`} href={`data:text/plain;charset=utf-8,${encodeURIComponent(bilingual)}`}>Download checklist (.txt)</a></p>
    {notice&&<p role="status">{notice}</p>}
  </article>:state==='success'?<article className="contact-slip">
    <h3>{cities[city]} hospital contacts</h3>
    {matches.map(record=><section key={record.id}>
      <h4>{record.name}</h4><p>{record.purpose}</p><a href={record.href}>{record.contact}</a>
    </section>)}
    <p>Choose a hospital contact above for the inquiry checklist.</p>
  </article>:<p>Choose a city to list hospital contacts, or select a hospital for an editable inquiry checklist.</p>}
  </section>;
  return <div data-capability={booking.id} data-operation={booking.operation} data-state={state}>
    <ToolFrame id="booking-finder" label={t.finderTitle} state={state} error={error} input={input} result={result}/>
  </div>;
}
