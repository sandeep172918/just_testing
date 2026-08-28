'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, AlertTriangle, ShieldCheck, UserCheck, Clock, RefreshCw, Sparkles, Building2 } from 'lucide-react';
import confetti from 'canvas-confetti';

function MarkAttendanceForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('t') || '';
  const windowIndexStr = searchParams.get('w') || '';
  const eventId = searchParams.get('e') || 'default';
  const intervalStr = searchParams.get('i') || '120';

  const windowIndex = windowIndexStr ? parseInt(windowIndexStr, 10) : undefined;
  const interval = parseInt(intervalStr, 10) || 120;

  const [admissionNumber, setAdmissionNumber] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [recordedData, setRecordedData] = useState<{ admissionNumber: string; name?: string; timestamp: string } | null>(null);

  // Check if missing parameters
  useEffect(() => {
    if (!token || windowIndex === undefined) {
      setStatus('error');
      setErrorMessage('Invalid or missing QR attendance token. Please scan the QR code displayed on the screen.');
    }
  }, [token, windowIndex]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admissionNumber.trim()) {
      setStatus('error');
      setErrorMessage('Please enter your Admission Number.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    setIsExpired(false);
    setIsDuplicate(false);

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admissionNumber: admissionNumber.trim().toUpperCase(),
          name: name.trim(),
          token,
          windowIndex,
          eventId,
          interval,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setRecordedData({
          admissionNumber: data.record.admissionNumber,
          name: data.record.name,
          timestamp: data.record.timestamp,
        });

        // Trigger confetti celebration
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10B981', '#3B82F6', '#6366F1', '#EC4899', '#F59E0B'],
          });
        } catch {
          // ignore
        }
      } else {
        setStatus('error');
        setErrorMessage(data.message || 'Failed to submit attendance.');
        if (data.expired) setIsExpired(true);
        if (data.isDuplicate) setIsDuplicate(true);
      }
    } catch {
      setStatus('error');
      setErrorMessage('Network error. Please check your connection and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 transition-all">
        {/* Header Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-800/80 mb-6">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-tight">Smart Attendance</h1>
              <p className="text-xs text-slate-400">Secure Live Verification</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Active Session
          </span>
        </div>

        {/* Success View */}
        {status === 'success' && recordedData && (
          <div className="text-center py-4 space-y-5 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-500/15 border-2 border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-white">Attendance Verified!</h2>
              <p className="text-sm text-slate-400">Your attendance has been recorded successfully.</p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4 text-left space-y-3">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Admission No</span>
                <span className="text-base font-bold text-emerald-400 font-mono tracking-wide">
                  {recordedData.admissionNumber}
                </span>
              </div>
              {recordedData.name && (
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Name</span>
                  <span className="text-sm font-medium text-slate-200">{recordedData.name}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Recorded At</span>
                <span className="text-xs text-slate-300 font-mono">
                  {new Date(recordedData.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-lg text-xs text-emerald-300/90 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>You may now close this tab or lock your phone.</span>
            </div>
          </div>
        )}

        {/* Input Form View */}
        {status !== 'success' && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admission" className="block text-sm font-semibold text-slate-200 mb-1.5">
                Admission / Roll Number <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="admission"
                  type="text"
                  required
                  autoFocus
                  value={admissionNumber}
                  onChange={(e) => setAdmissionNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. 21BCE1024 or 2024CS012"
                  className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 font-mono text-base sm:text-lg tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  disabled={status === 'loading'}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1.5">Enter your official institutional registration/admission number.</p>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1.5">
                Student Name <span className="text-slate-500 text-xs">(Optional)</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                disabled={status === 'loading'}
              />
            </div>

            {/* Error / Alert Message */}
            {status === 'error' && (
              <div
                className={`p-3.5 rounded-xl text-sm border flex items-start gap-3 animate-in fade-in-50 duration-200 ${
                  isDuplicate
                    ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                    : isExpired
                    ? 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                    : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                }`}
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-current" />
                <div className="flex-1 text-xs sm:text-sm">
                  <p className="font-semibold">{isExpired ? 'QR Expired' : isDuplicate ? 'Already Recorded' : 'Submission Notice'}</p>
                  <p className="mt-0.5 opacity-90">{errorMessage}</p>
                  {isExpired && (
                    <p className="mt-1.5 font-medium underline cursor-pointer" onClick={() => window.location.reload()}>
                      Please scan the new QR code shown on the screen.
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'loading' || !admissionNumber.trim()}
              className="w-full py-3.5 px-5 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center space-x-2"
            >
              {status === 'loading' ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Verifying & Recording...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-5 h-5" />
                  <span>Mark My Attendance</span>
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <div className="inline-flex items-center text-[11px] text-slate-400 gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Rotating Anti-Proxy Security Active (2-min window)</span>
              </div>
            </div>
          </form>
        )}
      </div>

      <footer className="mt-6 text-center text-xs text-slate-400">
        <p>Instant QR Attendance System &bull; Fast &amp; Proxy-Proof</p>
      </footer>
    </div>
  );
}

export default function MarkAttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
          <div className="flex items-center gap-3 text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
            <span>Loading attendance session...</span>
          </div>
        </div>
      }
    >
      <MarkAttendanceForm />
    </Suspense>
  );
}
