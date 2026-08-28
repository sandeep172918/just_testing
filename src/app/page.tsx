'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QRCodePresenter from '@/components/QRCodePresenter';
import AttendanceTable from '@/components/AttendanceTable';
import ManualEntryModal from '@/components/ManualEntryModal';
import { AttendanceItem } from '@/lib/db';
import {
  QrCode,
  Users,
  Clock,
  Sparkles,
  Settings2,
  Calendar,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [eventName, setEventName] = useState<string>('Event Attendance');
  const [eventId, setEventId] = useState<string>('event-01');
  const [intervalSeconds, setIntervalSeconds] = useState<number>(120); // 2 minutes default
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Load saved preferences from localStorage if available
  useEffect(() => {
    try {
      const savedName = localStorage.getItem('qr_event_name');
      const savedId = localStorage.getItem('qr_event_id');
      const savedInterval = localStorage.getItem('qr_interval');
      if (savedName) setEventName(savedName);
      if (savedId) setEventId(savedId);
      if (savedInterval) setIntervalSeconds(parseInt(savedInterval, 10));
    } catch {
      // ignore
    }
  }, []);

  const handleUpdateEventName = (name: string) => {
    setEventName(name);
    try {
      localStorage.setItem('qr_event_name', name);
    } catch {}
  };

  const handleUpdateInterval = (interval: number) => {
    setIntervalSeconds(interval);
    try {
      localStorage.setItem('qr_interval', interval.toString());
    } catch {}
  };

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch(`/api/attendance?eventId=${encodeURIComponent(eventId)}`);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
      }
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  // Initial fetch and auto-polling every 3 seconds for real-time updates
  useEffect(() => {
    fetchRecords();
    const interval = setInterval(() => {
      fetchRecords();
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchRecords]);

  const handleClearRecords = async () => {
    try {
      const res = await fetch(`/api/attendance?eventId=${encodeURIComponent(eventId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setRecords([]);
      }
    } catch (err) {
      console.error('Failed to clear records:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <QrCode className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                Live Attendance Pro
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Anti-Proxy
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Auto-refreshing QR Code &bull; Live Admission Tracking
            </p>
          </div>
        </div>

        {/* Action Controls in Header */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              showSettings
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Settings Dropdown Bar */}
      {showSettings && (
        <div className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-8 py-4 animate-in slide-in-from-top duration-200">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Event Name
              </label>
              <input
                type="text"
                value={eventName}
                onChange={(e) => handleUpdateEventName(e.target.value)}
                placeholder="e.g. Workshop Day 1"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Event Session ID
              </label>
              <input
                type="text"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                placeholder="e.g. event-01"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                QR Refresh Interval
              </label>
              <select
                value={intervalSeconds}
                onChange={(e) => handleUpdateInterval(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={60}>1 Minute (Ultra Secure)</option>
                <option value={120}>2 Minutes (Recommended)</option>
                <option value={180}>3 Minutes</option>
                <option value={300}>5 Minutes</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Metric Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Scanned</p>
              <p className="text-xl sm:text-2xl font-black text-white">{records.length}</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">QR Cycle</p>
              <p className="text-xl sm:text-2xl font-black text-white">{intervalSeconds / 60} min</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-amber-600/15 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Status</p>
              <p className="text-sm font-bold text-emerald-400 flex items-center gap-1 mt-1">
                <CheckCircle2 className="w-4 h-4" /> Live Active
              </p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Event ID</p>
              <p className="text-sm font-bold text-slate-200 font-mono mt-1 truncate max-w-[120px]">
                {eventId}
              </p>
            </div>
          </div>
        </div>

        {/* Dashboard Grid: Left QR Presenter, Right Attendance Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* QR Presenter Card (5 Cols on large) */}
          <div className="lg:col-span-5 h-full">
            <QRCodePresenter
              eventId={eventId}
              intervalSeconds={intervalSeconds}
              totalAttendees={records.length}
              eventName={eventName}
            />
          </div>

          {/* Records Table (7 Cols on large) */}
          <div className="lg:col-span-7 h-full">
            <AttendanceTable
              records={records}
              loading={loading}
              onRefresh={fetchRecords}
              onClear={handleClearRecords}
              onOpenManualEntry={() => setIsManualModalOpen(true)}
              eventId={eventId}
            />
          </div>
        </div>
      </main>

      {/* Manual Entry Modal */}
      <ManualEntryModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSuccess={fetchRecords}
        eventId={eventId}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-400">
        <p>
          QR Attendance Manager &bull; Designed for rapid event check-ins &bull; Ready for Vercel Deployment
        </p>
      </footer>
    </div>
  );
}
