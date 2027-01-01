import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';

let turnstileScriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-cf-turnstile="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.cfTurnstile = 'true';
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Cloudflare Turnstile failed to initialize'));
    };
    script.onerror = () => reject(new Error('Unable to load Cloudflare Turnstile script'));
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

export const CloudflareTurnstileWidget = ({ siteKey, onVerify, onExpire, resetCounter = 0 }) => {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    if (!siteKey) return;

    loadTurnstileScript()
      .then((turnstile) => {
        if (!active || !containerRef.current || !turnstile) return;
        if (widgetIdRef.current !== null) {
          try {
            turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore cleanup error
          }
          widgetIdRef.current = null;
        }
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token) => {
            setLoadError('');
            if (onVerify) onVerify(token);
          },
          'expired-callback': () => {
            if (onExpire) onExpire();
          },
          'error-callback': () => {
            setLoadError('Cloudflare verification encountered an error. Please retry.');
            if (onExpire) onExpire();
          },
        });
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Unable to load Cloudflare Turnstile.');
      });

    return () => {
      active = false;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup error
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, resetCounter]);

  return (
    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-bold text-slate-700 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-orange-500" />
          <span>Cloudflare Turnstile Security Check</span>
        </span>
        <span className="text-[10px] font-mono text-slate-400">Protected by Cloudflare</span>
      </div>

      <div ref={containerRef} className="min-h-[65px] flex items-center justify-center" />

      {loadError && (
        <div className="text-[11px] text-red-600 font-semibold flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}
    </div>
  );
};
