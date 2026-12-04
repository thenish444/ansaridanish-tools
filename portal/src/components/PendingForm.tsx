'use client';
import { useState } from 'react';

export function PendingForm({ initial }: { initial: string }) {
  const [reason, setReason] = useState(initial);
  const [saved, setSaved] = useState(false);
  return (
    <form className="mt-5 space-y-2" onSubmit={async (e) => {
      e.preventDefault();
      await fetch('/api/me/reason', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) });
      setSaved(true);
    }}>
      <label className="label" htmlFor="reason">Optional: what would you like to try? (speeds up approval)</label>
      <textarea id="reason" className="input min-h-[96px]" maxLength={500} value={reason} onChange={(e) => { setReason(e.target.value); setSaved(false); }} placeholder="e.g. Video ads for our skincare brand, and checking our Shopify feed" />
      <button className="btn btn-secondary" type="submit">{saved ? 'Saved' : 'Send'}</button>
    </form>
  );
}
