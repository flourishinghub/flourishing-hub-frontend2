'use client';

// Public, no-login walk-in check-in (e.g. Recharge Zone QR, 1-10 Dec 2026).
// The student taps "Sign in with Google", Google shows its own account
// chooser, and the backend verifies the Google ID token and records the
// email. Not under any protected path in middleware.ts, and it does not use
// the site login — the normal signup/login/check-in flow is untouched.
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Program = {
  code: string; title: string; subtitle?: string; feedbackUrl?: string | null; googleClientId: string;
  open: boolean; ended: boolean;
  today?: { date: string; from: string; to: string } | null;
  next?: { date: string; from: string; to: string } | null;
};

declare global {
  interface Window { google?: any }
}

export default function WalkInPage() {
  const { code } = useParams<{ code: string }>();
  const [program, setProgram] = useState<Program | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'saving' | 'done' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<{ email: string; name?: string; alreadyCheckedIn: boolean } | null>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API_URL}/walk-in/${code}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => {
        if (!j.success) throw new Error(j.message || 'Page not found');
        setProgram(j.data);
        setStatus('ready');
      })
      .catch((e) => { setStatus('error'); setMessage(e.message || 'Could not load this page. Please refresh.'); });
  }, [code]);

  const onCredential = async (response: { credential: string }) => {
    setStatus('saving');
    try {
      const r = await fetch(`${API_URL}/walk-in/${code}/check-in`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });
      const j = await r.json();
      if (!j.success) throw new Error(j.message || 'Check-in failed. Please try again.');
      setResult(j.data);
      setStatus('done');
    } catch (e: any) {
      setStatus('ready');
      setMessage(e.message || 'Check-in failed. Please try again.');
    }
  };

  // Load Google Identity Services and draw the "Sign in with Google" button.
  useEffect(() => {
    if (status !== 'ready' || !program?.open || !buttonRef.current) return;
    const draw = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: program.googleClientId,
        callback: onCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', width: 280,
      });
    };
    if (window.google?.accounts?.id) { draw(); return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = draw;
    s.onerror = () => setMessage('Could not load Google sign-in. Check your internet and refresh.');
    document.body.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, program]);

  const fmt = (w?: { date: string; from: string; to: string } | null) =>
    w ? `${new Date(w.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${w.from}–${w.to}` : '';

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-center shadow-2xl">
        <div className="text-4xl mb-3">🌿</div>
        <h1 className="text-2xl font-bold text-white">{program?.title || 'Check-in'}</h1>
        {program?.subtitle && <p className="text-sm text-white/50 mt-1">{program.subtitle}</p>}

        <div className="mt-7 min-h-[120px] flex flex-col items-center justify-center gap-3">
          {status === 'loading' && <p className="text-white/60 text-sm">Loading…</p>}

          {status === 'error' && <p className="text-red-400 text-sm">{message}</p>}

          {status === 'ready' && program && !program.open && (
            <p className="text-white/70 text-sm">
              {program.ended
                ? `${program.title} has ended. Thank you for visiting!`
                : `Check-in is closed right now.${program.next ? ` Next: ${fmt(program.next)} IST.` : ''}`}
            </p>
          )}

          {(status === 'ready' || status === 'saving') && program?.open && (
            <>
              <p className="text-white/70 text-sm">Tap below and choose your Google account to check in.</p>
              <div ref={buttonRef} className={status === 'saving' ? 'opacity-40 pointer-events-none' : ''} />
              {status === 'saving' && <p className="text-white/60 text-sm">Checking you in…</p>}
              {message && status === 'ready' && <p className="text-red-400 text-sm">{message}</p>}
            </>
          )}

          {status === 'done' && result && (
            <>
              <div className="text-5xl">✅</div>
              <p className="text-lg font-semibold text-white">
                {result.alreadyCheckedIn ? 'You are already checked in today' : "You're checked in!"}
              </p>
              <p className="text-sm text-white/60 break-all">{result.email}</p>
              <p className="text-sm text-white/50">
                {result.alreadyCheckedIn ? `Thank you for visiting the ${program?.title}!` : `Enjoy the ${program?.title}.`}
              </p>
              {program?.feedbackUrl && (
                <>
                  <a
                    href={program.feedbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 inline-block rounded-full px-6 py-3 font-semibold text-white ${result.alreadyCheckedIn ? 'bg-emerald-500 text-base' : 'bg-white/10 text-sm'}`}
                  >
                    📝 Give Feedback
                  </a>
                  {!result.alreadyCheckedIn && (
                    <p className="text-xs text-white/40">Before you leave, scan the QR again (or tap this button) to share your feedback.</p>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <p className="mt-8 text-[11px] text-white/30">
          We only record your email to count visitors. <a href="/privacy" className="underline">Privacy</a>
        </p>
      </div>
    </main>
  );
}
