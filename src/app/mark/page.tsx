'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, AlertTriangle, ShieldCheck, UserCheck, RefreshCw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

function MarkAttendanceForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('t') || '';
  const windowIndexStr = searchParams.get('w') || '';
  const eventId = searchParams.get('e') || 'default';
  const eventTitle = searchParams.get('title') || 'Event Attendance';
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

  useEffect(() => {
    if (!token || windowIndex === undefined) {
      setStatus('error');
      setErrorMessage('Invalid or missing QR link. Please scan the QR code displayed on screen.');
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

        try {
          confetti({
            particleCount: 75,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#10B981', '#3B82F6', '#6366F1', '#EC4899'],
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
      {/* Subtle glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-800 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-tight">{eventTitle}</h1>
              <p className="text-xs text-slate-400">Attendance Verification</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Active
          </span>
        </div>

        {/* Success View */}
        {status === 'success' && recordedData && (
          <div className="text-center py-4 space-y-5 animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-emerald-500/15 border-2 border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Attendance Recorded!</h2>
              <p className="text-xs text-slate-400">Your attendance has been verified.</p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-4 text-left space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                <span className="text-xs text-slate-400 font-medium">Admission No</span>
                <span className="text-base font-bold text-emerald-400 font-mono">
                  {recordedData.admissionNumber}
                </span>
              </div>
              {recordedData.name && (
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                  <span className="text-xs text-slate-400 font-medium">Name</span>
                  <span className="text-sm font-medium text-slate-200">{recordedData.name}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Time</span>
                <span className="text-xs text-slate-300 font-mono">
                  {new Date(recordedData.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <div className="p-3 bg-emerald-950/30 border border-emerald-800/30 rounded-lg text-xs text-emerald-300/90 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>You may now close this window.</span>
            </div>
          </div>
        )}

        {/* Input Form View */}
        {status !== 'success' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admission" className="block text-sm font-semibold text-slate-200 mb-1.5">
                Admission / Roll Number <span className="text-rose-400">*</span>
              </label>
              <input
                id="admission"
                type="text"
                required
                autoFocus
                value={admissionNumber}
                onChange={(e) => setAdmissionNumber(e.target.value.toUpperCase())}
                placeholder="Enter Admission Number"
                className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 font-mono text-base tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                disabled={status === 'loading'}
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1.5">
                Name <span className="text-slate-500 text-xs">(Optional)</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                disabled={status === 'loading'}
              />
            </div>

            {/* Error Message */}
            {status === 'error' && (
              <div
                className={`p-3 rounded-xl text-xs sm:text-sm border flex items-start gap-2.5 ${
                  isDuplicate
                    ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                    : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>{errorMessage}</p>
                  {isExpired && (
                    <p className="mt-1 font-semibold underline cursor-pointer" onClick={() => window.location.reload()}>
                      Please scan the latest QR code.
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'loading' || !admissionNumber.trim()}
              className="w-full py-3.5 px-5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center space-x-2"
            >
              {status === 'loading' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Recording Attendance...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Submit Attendance</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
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
            <span>Loading...</span>
          </div>
        </div>
      }
    >
      <MarkAttendanceForm />
    </Suspense>
  );
}
