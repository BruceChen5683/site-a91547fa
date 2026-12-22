'use client';

import {useRef, useState} from 'react';

const sentence = 'I asked [original team] about [request] for my relative and was referred to your department — could you tell me who can confirm [remaining question]?';

export function ReferralMessage() {
  return <CopyMessage
    question="What should I say if the hospital refers me to another department?"
    sentence={sentence}
    label="Copy referral message"
    confirmation="Referral message copied."
  />;
}

export function EmailReplyRequest() {
  return <CopyMessage
    question="Can I ask for an email reply instead of a call?"
    sentence="I’m overseas and can’t reliably take calls about my relative’s care, so could you please reply by email and arrange a time with me first if a call is necessary?"
    label="Copy email reply request"
    confirmation="Email reply request copied."
  />;
}

function CopyMessage({question, sentence, label, confirmation}: {
  question: string; sentence: string; label: string; confirmation: string;
}) {
  const message = useRef<HTMLParagraphElement>(null);
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(sentence);
      setStatus(confirmation);
    } catch {
      if (message.current) window.getSelection()?.selectAllChildren(message.current);
      setStatus('Clipboard access unavailable. Copy the sentence manually.');
    }
  }

  return <div className="ss-flow">
    <h3>{question}</h3>
    <p ref={message} className="max-w-prose">{sentence}</p>
    <button type="button" className="copy-list" onClick={copy}>{label}</button>
    <div role="status">{status}</div>
  </div>;
}
