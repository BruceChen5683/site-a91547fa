'use client';
import {useState, useRef} from 'react';
import {ToolFrame, Fields, Field, PrimaryAction} from '../Layout';
import {hospitals} from '../../lib/hospitals';

const cities = [{value: '上海', label: 'Shanghai'}, {value: '北京', label: 'Beijing'}];
function inquiry(h: typeof hospitals[number]) {
  return `Hello, I’m planning a visit to ${h.city} and would like to arrange a first outpatient appointment at ${h.name}.

Please reply by email if possible. If a call is needed, my preferred callback window is 9:00–11:00 a.m. New York time.

Could you tell me whether I can book before arriving in China, which department to contact and what records to prepare? Is English-language assistance available?

If this is not the right office, how can I reach the appointment team? Thank you.`;
}

export function BookingFinder() {
  const [city, setCity] = useState('');
  const [id, setId] = useState('');
  const [draft, setDraft] = useState<string | null>(null);
  const [notice, notify] = useState('');
  const txt = useRef<HTMLTextAreaElement>(null);
  const matches = hospitals.filter(h => h.city === cities.find(c => c.value === city)?.label);
  const h = matches.find(r => r.id === id);
  const text = draft ?? (h ? inquiry(h) : '');
  function selectHospital(value: string) {
    setId(value);
    setDraft(null);
    notify('');
  }
  function selectCity(value: string) {
    const label = cities.find(c => c.value === value)?.label;
    setCity(value);
    selectHospital(hospitals.find(r => r.city === label)?.id ?? '');
  }
  async function copy() {
    if (!h || !text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      notify('Checklist copied.');
    } catch {
      txt.current?.focus();
      txt.current?.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Keep text selected. */ }
      notify(copied ? 'Checklist copied.' : 'Select and copy the checklist below.');
    }
  }
  return <div data-capability="booking-finder" data-operation="booking-finder" data-state={h ? 'success' : 'idle'}>
    <ToolFrame id="booking-finder" state={h ? 'success' : 'idle'} label="Find a hospital contact" input={<>
      <h2>Find a hospital contact</h2>
      <Fields>
        <Field label="City" htmlFor="city">
          <select id="city" data-tool-input="city" value={city} onChange={e => selectCity(e.target.value)}>
            <option value="">Choose a city</option>
            {cities.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Hospital" htmlFor="channel">
          <select id="channel" data-tool-input="channel" disabled={!city} value={id} onChange={e => selectHospital(e.target.value)}>
            {!city && <option value="">Choose a city first</option>}
            {matches.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </Field>
      </Fields>
      <PrimaryAction disabled={!h || !text.trim()} onClick={copy} data-tool-run="booking-finder" data-jtbd-action="booking-finder">Copy inquiry checklist</PrimaryAction>
      {notice && <p role="status">{notice}</p>}
    </>} result={h ? <article key={h.id} data-tool-output="booking-finder" data-state="ready" className="contact-slip">
      <h3>{h.name}</h3><p>{h.purpose}</p><a href={h.href}>{h.contact}</a>
      <p>Backup contact: {h.phone ? <a href={h.phone}>{h.backup}</a> : h.backup}</p>
      <p className="provenance"><a href={h.source}>Hospital source</a> · Page checked <time>2026-12-11</time></p>
      <label htmlFor="questions">English inquiry checklist — edit before copying</label>
      <textarea ref={txt} id="questions" value={text} onChange={e => {setDraft(e.target.value); notify('');}} rows={5}/>
    </article> : undefined}/>
  </div>;
}
