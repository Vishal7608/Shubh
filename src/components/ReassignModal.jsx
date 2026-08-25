import React, { useState } from 'react';
import { X, ArrowRight, UserCheck, Calendar, Lock } from 'lucide-react';
import { getTodayDateString, formatDate } from '../utils/caseRules';

const TECHNICIANS = ['Patil', 'Anwar', 'Jignesh', 'Bhavesh'];

export const ReassignModal = ({
  isOpen,
  onClose,
  caseItem,
  onReassign,
}) => {
  const today = getTodayDateString();
  const [selectedTech, setSelectedTech] = useState(
    caseItem?.technician || 'Patil'
  );
  const [reassignDate, setReassignDate] = useState(today);
  const [reason, setReason] = useState('');

  if (!isOpen || !caseItem) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onReassign(caseItem.id, selectedTech, reassignDate, reason.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="my-auto w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <ArrowRight className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Reassign Pending Case</h2>
              <p className="font-mono text-xs font-bold text-blue-700">#{caseItem.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-6 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-bold text-slate-900">{caseItem.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Appliance & Task:</span>
              <span className="text-slate-700">{caseItem.applianceType} • {caseItem.taskType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Original Assign Date:</span>
              <span className="font-mono text-slate-700">{formatDate(caseItem.assignDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Currently Assigned To:</span>
              <span className="font-semibold text-blue-700">{caseItem.technician}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-blue-600" />
              Assign to New / Same Technician <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            >
              {TECHNICIANS.map((tech) => (
                <option key={tech} value={tech}>
                  {tech} {tech === caseItem.technician ? '(Current Technician)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Reassign Date (Current Live Date)
            </label>
            <input
              type="date"
              value={reassignDate}
              min={today}
              onChange={(e) => setReassignDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reassignment Note / Reason
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Carried over from yesterday because customer was not available; rescheduled for today morning."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="rounded-lg bg-blue-50/50 p-2.5 border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
            <Lock className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Case ID <strong>#{caseItem.id}</strong> and its historical complaints remain preserved. Status flips to <strong>Assigned</strong> for today.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-confirm-reassign"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              Confirm Reassignment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
