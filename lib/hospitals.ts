export const hospitals = [
 {city:'Shanghai',id:'shanghai-jiahui',name:'Jiahui international patient inquiries',purpose:'Ask in English which department to contact. This inquiry does not book an appointment.',contact:'internationaloffice@jiahui.com',href:'mailto:internationaloffice@jiahui.com',backup:'+86 (021) 5339 3393',phone:'tel:+862153393393',source:'https://www.jiahui.com/en/contact/'},
 {city:'Shanghai',id:'shanghai-ufh',name:'Shanghai United Family appointments',purpose:'The booking page explains how to apply by email. A request is not a confirmed appointment.',contact:'English appointment guide',href:'https://shanghai.ufh.com.cn/make-an-appointment?lang=en',backup:'400 639 3900',phone:'tel:4006393900',source:'https://shanghai.ufh.com.cn/make-an-appointment?lang=en'},
 {city:'Beijing',id:'beijing-ufh',name:'Beijing United Family appointments',purpose:'Email the published appointment address and wait for confirmation from the hospital.',contact:'4008919191@ufh.com.cn',href:'mailto:4008919191@ufh.com.cn',backup:'(010) 5927 7000',phone:'tel:01059277000',source:'https://beijing.ufh.com.cn/make-an-appointment?lang=en'},
 {city:'Beijing',id:'beijing-pumch',name:'Peking Union international clinic booking guide',purpose:'Call the international patient hotline and press 2 for English.',contact:'+86-10-69156699',href:'tel:+861069156699',backup:'No verified alternative at this hospital',phone:'',source:'https://www.pumch.cn/en/new_service.html'}
];

export const cities: Record<string,string> = {'上海':'Shanghai','北京':'Beijing'};

import type {UiStrings} from './ui-strings';

export function findBookingContacts(city: string, channel: string, t: UiStrings) {
  const name = Object.hasOwn(cities, city) ? cities[city] : undefined;
  const matches = hospitals.filter(record => record.city === name);
  const h = matches.find(record => record.id === channel);
  const error = !matches.length ? t.needCity : channel && !h ? t.needChannel : '';
  const checklist = h ? `${h.city} | ${h.name}\n${h.contact}\n\n${h.id==='shanghai-jiahui'?'I would like to ask about arranging a first outpatient visit':'I would like to request a first outpatient appointment'} for [reason for the visit]. Please reply by email. If a call is needed, I am available on [date] from [start time] to [end time] in [time zone].\n\n${h.id==='shanghai-jiahui'?'Which department should we contact? How can we request an appointment in English once we know the department?':t.questionEn}\n\n${t.fallback}: ${h.backup}\n${t.checked}: 2026-12-11\n${h.source}` : '';
  return {matches, hospital: h, checklist, error};
}
