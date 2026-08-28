'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QRCodePresenter from '@/components/QRCodePresenter';
import AttendanceTable from '@/components/AttendanceTable';
import ManualEntryModal from '@/components/ManualEntryModal';
import { AttendanceItem } from '@/lib/db';
import {
  Lock,
  KeyRound,
  LogOut,
  Edit2,
  Check,
  QrCode,
  Users,
  Clock,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  // Event Configuration
  const [eventName, setEventName] = useState<string>('Guidance Session');
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleInput, setTitleInput] = useState<string>('Guidance Session');
  const [eventId, setEventId] = useState<string>('session-1');
  const [intervalSeconds, setIntervalSeconds] = useState<number>(120);

  // Attendance Records
  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);

  // Check saved session & preferences on mount
  useEffect(() => {
    try {
      const savedAuth = sessionStorage.getItem('admin_authenticated');
      if (savedAuth === 'true') {
        setIsAuthenticated(true);
      }

      const savedName = localStorage.getItem('qr_event_name');
      if (savedName) {
        setEventName(savedName);
        setTitleInput(savedName);
      }

      const savedId = localStorage.getItem('qr_event_id');
      if (savedId) setEventId(savedId);

      const savedInterval = localStorage.getItem('qr_interval');
      if (savedInterval) setIntervalSeconds(parseInt(savedInterval, 10));
    } catch {
      // ignore
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput) {
      setLoginError('Please enter the admin password');
      return;
    }

    setLoginLoading(true);
    setLoginError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_authenticated', 'true');
        setPasswordInput('');
      } else {
        setLoginError(data.message || 'Incorrect password');
      }
    } catch {
      setLoginError('Unable to connect to server');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('admin_authenticated');
    } catch {}
  };

  const handleSaveTitle = () => {
    const trimmed = titleInput.trim() || 'Session Attendance';
    setEventName(trimmed);
    setIsEditingTitle(false);
    try {
      localStorage.setItem('qr_event_name', trimmed);
    } catch {}
  };

  const fetchRecords = useCallback(async () => {
    if (!isAuthenticated) return;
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
  }, [eventId, isAuthenticated]);

  // Initial fetch and auto-polling
  useEffect(() => {
    if (isAuthenticated) {
      fetchRecords();
      const interval = setInterval(() => {
        fetchRecords();
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [fetchRecords, isAuthenticated]);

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

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  // Admin Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Admin Access</h2>
            <p className="text-xs text-slate-400">Enter your password to manage attendance</p>
          </div>

          {loginError && (
            <div className="p-3 bg-rose-950/50 border border-rose-800/60 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading || !passwordInput}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
            >
              {loginLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <span>Unlock Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Header with Title Editing and Logout */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/20">
            <QrCode className="w-5 h-5 text-white" />
          </div>

          {/* Inline Editable Event Title */}
          {isEditingTitle ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={titleInput}
                autoFocus
                onChange={(e) => setTitleInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                className="px-2.5 py-1 bg-slate-950 border border-indigo-500 rounded-lg text-sm text-white font-bold focus:outline-none"
                placeholder="e.g. Guidance Session"
              />
              <button
                onClick={handleSaveTitle}
                className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs"
                title="Save Title"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => setIsEditingTitle(true)}
              className="flex items-center gap-2 cursor-pointer group hover:opacity-90"
              title="Click to rename session title"
            >
              <h1 className="font-bold text-base sm:text-lg text-white tracking-tight">
                {eventName}
              </h1>
              <Edit2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            </div>
          )}
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>{records.length} Attendees</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-rose-400 rounded-xl text-xs font-semibold transition-all"
            title="Lock Admin Dashboard"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </header>

      {/* Main Grid: QR Presenter on Left, Attendance Table on Right */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Dynamic QR Presenter */}
          <div className="lg:col-span-5 h-full">
            <QRCodePresenter
              eventId={eventId}
              intervalSeconds={intervalSeconds}
              totalAttendees={records.length}
              eventName={eventName}
            />
          </div>

          {/* Right: Attendance Table */}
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
    </div>
  );
}
