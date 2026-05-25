import { useState } from 'react';
export function useCopy(ms = 2000) {
  const [copied, setCopied] = useState(false);
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), ms); return true; }
    catch { return false; }
  };
  return { copied, copy };
}
