import { capabilityById, capabilityContracts, capabilityRunners } from './capabilities';
import type { CapabilityContract, CapabilityRunner } from './capability-runtime';
import { findBookingContacts } from './hospitals';
import { siteConfig } from './site-config';
import { uiStringsFor } from './ui-strings';

const spec = siteConfig.toolSpecs!.find(tool => tool.id === 'booking-finder')!;
const t = uiStringsFor('en');
export const booking: CapabilityContract = {
  id: spec.id, operation: spec.id, title: spec.title, summary: spec.jtbd,
  params: {}, execution: spec.execution, privacy: spec.privacy, privacyNote: spec.privacyNote,
  inputs: spec.inputs,
  outputs: [{kind:'text', label:spec.output.label}, {kind:'table', label:'Hospital contacts'}],
  states: {idle:t.cityEmpty, working:'Finding contacts', success:'Contacts found', error:'Check your selection', empty:'No contacts found'},
  validation: [{id:'city', rule:'required', message:t.needCity}, {id:'channel', rule:'matches-city', message:t.needChannel}],
  limits: {}, telemetry:['task_start','task_complete','export']
};

const runBooking: CapabilityRunner = async ({city,channel}) => {
  const {matches,hospital,checklist,error} = findBookingContacts(
    typeof city === 'string' ? city : '', String(channel ?? ''), t
  );
  if (error) return {status:'error', message:error};
  const rows = (hospital ? [hospital] : matches).map(record => ({
    recordKey:record.id, sourceUrl:record.source,
    cells:[record.name, record.purpose, record.contact, record.backup]
  }));
  return {status:'success', text:checklist, table:{
    columns:['Hospital contact','Purpose','Contact details',t.fallback], rows, total:rows.length, lastCheckedAt:'2026-12-11'
  }};
};

// Register the native operation in the shared registry without changing generated files.
if (!capabilityById(booking.id)) capabilityContracts.push(booking);
capabilityRunners[booking.operation] = runBooking;
export function lookupContacts(city:string, channel:string) {
  return capabilityRunners[booking.operation]({city,channel}, {params:booking.params});
}
