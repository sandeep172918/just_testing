'use client';

import React, { useState, useMemo } from 'react';
import { AttendanceItem } from '@/lib/db';
import {
  Search,
  Download,
  Copy,
  Check,
  Trash2,
  UserPlus,
  RefreshCw,
  Clock,
  Hash,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';

interface AttendanceTableProps {
  records: AttendanceItem[];
  loading: boolean;
  onRefresh: () => void;
  onClear: () => void;
  onOpenManualEntry: () => void;
  eventId: string;
}

export default function AttendanceTable({
  records,
  loading,
  onRefresh,
  onClear,
  onOpenManualEntry,
  eventId,
}: AttendanceTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filteredRecords = useMemo(() => {
    if (!searchTerm.trim()) return records;
    const term = searchTerm.toLowerCase();
    return records.filter(
      (r) =>
        r.admissionNumber.toLowerCase().includes(term) ||
        (r.name && r.name.toLowerCase().includes(term))
    );
  }, [records, searchTerm]);

  const handleCopyAll = () => {
    if (records.length === 0) return;
    const admissionList = records.map((r) => r.admissionNumber).join('\n');
    navigator.clipboard.writeText(admissionList);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportCSV = () => {
    window.open(`/api/export?eventId=${encodeURIComponent(eventId)}`, '_blank');
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col h-full">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Recorded Attendees</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {records.length} Total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Live roster of scanned admission numbers</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={onOpenManualEntry}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all"
            title="Manually record a student"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Manual</span>
          </button>

          <button
            onClick={handleCopyAll}
            disabled={records.length === 0}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
            title="Copy all admission numbers to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied All!' : 'Copy Numbers'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={records.length === 0}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700/80 hover:bg-emerald-600 text-white disabled:opacity-40 rounded-xl text-xs font-semibold border border-emerald-600/50 shadow-lg shadow-emerald-700/20 transition-all"
            title="Download CSV for Excel / Google Sheets"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onRefresh}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-all"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {records.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="p-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-200 rounded-xl border border-rose-800/50 transition-all"
              title="Clear all records"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Clear Confirmation Prompt */}
      {showClearConfirm && (
        <div className="my-4 p-4 bg-rose-950/60 border border-rose-800/80 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5 text-rose-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>Are you sure you want to clear all {records.length} records? This cannot be undone.</span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowClearConfirm(false)}
              className="px-3 py-1.5 bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onClear();
                setShowClearConfirm(false);
              }}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-rose-600/30"
            >
              Confirm Clear
            </button>
          </div>
        </div>
      )}

      {/* Search Input Bar */}
      <div className="py-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Admission No. or Name..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Records Table / List */}
      <div className="flex-1 overflow-y-auto max-h-[460px] rounded-2xl border border-slate-800/80 bg-slate-950/40 divide-y divide-slate-800/60 custom-scrollbar">
        {filteredRecords.length === 0 ? (
          <div className="py-14 text-center text-slate-400 flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/50 flex items-center justify-center text-slate-600">
              <Hash className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-400">
              {searchTerm ? 'No admission numbers match your search' : 'No attendance recorded yet'}
            </p>
            <p className="text-xs text-slate-400 max-w-xs">
              {searchTerm
                ? 'Try searching with another keyword or admission number.'
                : 'Scanned admission numbers will appear here in real-time.'}
            </p>
          </div>
        ) : (
          filteredRecords.map((record, index) => (
            <div
              key={record.id || index}
              className="px-4 py-3.5 flex items-center justify-between hover:bg-slate-800/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-slate-400 w-6 text-right">
                  {records.length - index}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-indigo-300 group-hover:text-indigo-200 transition-colors">
                      {record.admissionNumber}
                    </span>
                    {record.name && (
                      <span className="text-xs text-slate-300 font-medium">({record.name})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatTime(record.timestamp)}
                    </span>
                    {record.ip && <span className="opacity-40">&bull; IP: {record.ip.slice(0, 12)}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Recorded
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer live sync indicator */}
      <div className="pt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60 mt-3">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Auto-sync active (every 3s)
        </span>
        <span>Showing {filteredRecords.length} of {records.length} records</span>
      </div>
    </div>
  );
}
