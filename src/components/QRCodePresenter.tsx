'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, Maximize2, Minimize2, Copy, Check, ShieldAlert, Sparkles, Smartphone, Users } from 'lucide-react';

interface QRCodePresenterProps {
  eventId: string;
  intervalSeconds: number;
  totalAttendees: number;
  eventName: string;
}

export default function QRCodePresenter({
  eventId,
  intervalSeconds = 120,
  totalAttendees,
  eventName,
}: QRCodePresenterProps) {
  const [token, setToken] = useState<string>('');
  const [windowIndex, setWindowIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(intervalSeconds);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [scanUrl, setScanUrl] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchToken = useCallback(async () => {
    try {
      const res = await fetch(`/api/qr-token?eventId=${encodeURIComponent(eventId)}&interval=${intervalSeconds}`);
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        setWindowIndex(data.windowIndex);
        setTimeLeft(data.remainingSeconds);

        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const url = `${origin}/mark?t=${data.token}&w=${data.windowIndex}&e=${encodeURIComponent(eventId)}&i=${intervalSeconds}`;
        setScanUrl(url);
      }
    } catch (err) {
      console.error('Error fetching token:', err);
    } finally {
      setLoading(false);
    }
  }, [eventId, intervalSeconds]);

  useEffect(() => {
    fetchToken();
  }, [fetchToken]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          fetchToken();
          return intervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchToken, intervalSeconds]);

  // Update URL whenever token or windowIndex updates
  useEffect(() => {
    if (token && typeof window !== 'undefined') {
      const origin = window.location.origin;
      const url = `${origin}/mark?t=${token}&w=${windowIndex}&e=${encodeURIComponent(eventId)}&i=${intervalSeconds}`;
      setScanUrl(url);
    }
  }, [token, windowIndex, eventId, intervalSeconds]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error('Error attempting to enable fullscreen:', err);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const copyUrl = () => {
    if (!scanUrl) return;
    navigator.clipboard.writeText(scanUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  const progressPercent = ((intervalSeconds - timeLeft) / intervalSeconds) * 100;

  return (
    <div
      ref={containerRef}
      className={`relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between shadow-2xl transition-all ${
        isFullscreen ? 'w-screen h-screen rounded-none p-12 justify-center bg-slate-950 gap-6' : ''
      }`}
    >
      {/* Header Info */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Live Anti-Proxy QR
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Present on Fullscreen / Projector'}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/50"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={fetchToken}
            title="Refresh QR Code Now"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main QR Card */}
      <div className="flex flex-col items-center text-center space-y-4 my-auto">
        <div className="space-y-1 max-w-sm">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {eventName || 'Event Attendance'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 flex items-center justify-center gap-1.5">
            <Smartphone className="w-4 h-4 text-indigo-400" />
            Scan with phone camera &amp; enter Admission No.
          </p>
        </div>

        {/* Dynamic QR Display with high contrast white background */}
        <div className="relative group p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-2xl border-4 border-indigo-500/30 transition-transform duration-300 hover:scale-[1.02]">
          {scanUrl ? (
            <QRCodeSVG
              value={scanUrl}
              size={isFullscreen ? 340 : 230}
              level="H"
              includeMargin={false}
              className="rounded-lg transition-all"
            />
          ) : (
            <div className="w-[230px] h-[230px] flex flex-col items-center justify-center bg-slate-100 rounded-lg text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
              <span className="text-xs font-medium">Generating QR...</span>
            </div>
          )}

          {/* Dynamic scanline overlay highlight effect */}
          <div className="absolute inset-0 rounded-2xl pointer-events-none border border-black/5" />
        </div>

        {/* Live Countdown Progress Bar */}
        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              QR Refreshes in:
            </span>
            <span className="font-mono text-indigo-400 text-sm font-bold">{formattedTime}</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
            <div
              className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                timeLeft < 20 ? 'bg-rose-500' : timeLeft < 45 ? 'bg-amber-500' : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
              }`}
              style={{ width: `${100 - progressPercent}%` }}
            />
          </div>
        </div>

        {/* Quick stats pills */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 border border-slate-700/60 rounded-xl text-xs font-medium text-slate-300">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              <strong className="text-white font-bold">{totalAttendees}</strong> Recorded
            </span>
          </div>

          <button
            onClick={copyUrl}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-700/50 rounded-xl text-xs font-medium text-indigo-300 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="w-full text-center pt-3 border-t border-slate-800/60 mt-4">
        <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Proxies are strictly prevented via 2-minute HMAC rolling windows.</span>
        </p>
      </div>
    </div>
  );
}
