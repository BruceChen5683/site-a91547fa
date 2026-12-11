'use client';
import {useEffect} from 'react';
import siteConfig from '../lib/site-config.json';

type Tags = {ga4?:string; gtm?:string; clarity?:string; cloudflare?:string; plausible?:{src:string;domain:string}};
type Queue = ((...values:unknown[])=>void) & {q?:IArguments[]};
let installed = false;
export function AnalyticsTags(){
  useEffect(()=>{
    if(process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || installed) return;
    installed = true;
    const {ga4, clarity, gtm, cloudflare, plausible}:Tags = siteConfig.analyticsTags || {};
    const w = window as unknown as {dataLayer:unknown[]; gtag:Queue; clarity:Queue};
    function load(src:string, attrs:Record<string,string>={}){
      const script=document.createElement('script');
      script.src=src; script.async=true;
      for(const [key,value] of Object.entries(attrs)) script.setAttribute(key,value);
      document.head.appendChild(script);
    }
    if(ga4){
      w.dataLayer=w.dataLayer||[];
      w.gtag=function(){w.dataLayer.push(arguments);};
      w.gtag('js',new Date()); w.gtag('config',ga4);
      load('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga4));
    }
    if(clarity){
      w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};
      load('https://www.clarity.ms/tag/'+encodeURIComponent(clarity));
    }
    if(gtm){
      w.dataLayer=w.dataLayer||[];
      w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      load('https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(gtm));
    }
    if(cloudflare) load('https://static.cloudflareinsights.com/beacon.min.js',{'data-cf-beacon':JSON.stringify({token:cloudflare})});
    if(plausible?.src && plausible.domain) load(plausible.src,{'data-domain':plausible.domain});
  },[]);
  return null;
}
