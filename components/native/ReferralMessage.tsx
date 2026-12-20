'use client';

import {useRef, useState} from 'react';

const sentence = 'I asked [original team] about [request] for my relative and was referred to your department — could you tell me who can confirm [remaining question]?';

export function ReferralMessage() {
  const message = useRef<HTMLParagraphElement>(null);
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(sentence);
      setStatus('Referral message copied.');
    } catch {
      if (message.current) window.getSelection()?.selectAllChildren(message.current);
      setStatus('Clipboard access unavailable. Copy the sentence manually.');
    }
  }

  return <div className="ss-flow">
    <h3>What should I say if the hospital refers me to another department?</h3>
    <p ref={message} className="max-w-prose">{sentence}</p>
    <button type="button" className="copy-list" onClick={copy}>Copy referral message</button>
    <div role="status">{status}</div>
  </div>;
}
