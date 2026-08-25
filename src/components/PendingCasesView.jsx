import React from 'react';
import { Clock, ArrowRight, User, Phone, MapPin, AlertCircle, Sparkles, CheckCircle, RefreshCw } from 'lucide-react';
import { formatDate, getTodayDateString } from '../utils/caseRules';

export const PendingCasesView = ({
  cases,
  onSelectCase,
  onOpenReassign,
  onPerformEODSweep,
}) => {
  const today = getTodayDateString();

  // Pending cases are either explicitly marked status='Pending' or created earlier and not closed yet
  const pendingCases = cases.filter((c) => c.status === 'Pending');
  const unfinishedToday = cases.filter(
    (c) => c.assignDate === today && (c.status === 'Assigned' || c.status === 'Red Zone')
  );

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Pending & Carried-Over Case Dispatch
            </h2>
            <p className="text-xs text-slate-500">
              Uncompleted service visits requiring technician reassignment without losing original Case ID or complaint history.
            </p>
          </div>
        </div>

        {/* EOD Sweep Trigger */}
        {unfinishedToday.length > 0 && (
          <button
            type="button"
            id="btn-sweep-eod"
            onClick={onPerformEODSweep}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 shadow-xs cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-amber-600" />
            Carry Over Today's {unfinishedToday.length} Incomplete Cases
          </button>
        )}
      </div>

      {/* Pending Cases List */}
      {pendingCases.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Zero Pending Backlog</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            All past cases have been verified and closed or reassigned for today's field run.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingCases.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-blue-600">#{c.id}</span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                      Pending Carry-Over
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    Orig. Assigned: {formatDate(c.assignDate)}
                  </span>
                </div>

                {/* Customer Details */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{c.customerName}</span>
                    <span className="font-semibold text-slate-600">{c.applianceType}</span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-blue-700 text-xs">
                    <Phone className="h-3 w-3 text-slate-400" />
                    <a href={`tel:${c.customerPhone}`} className="hover:underline">
                      {c.customerPhone}
                    </a>
                  </div>

                  <div className="flex items-start gap-1 text-slate-500 text-[11px]">
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0 mt-0.5" />
                    <span>{c.customerAddress}</span>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200 text-[11px] space-y-1 mt-2">
                    <div className="flex justify-between text-slate-700">
                      <span>Task Type: <strong className="text-slate-900">{c.taskType}</strong></span>
                      <span className="font-mono font-bold text-slate-900">₹{c.chargeAmount}</span>
                    </div>
                    <div className="text-slate-600">
                      Technician Assigned: <strong className="text-slate-800">{c.technician}</strong>
                    </div>
                    {c.remark && (
                      <div className="text-slate-500 pt-1 border-t border-slate-200/80 italic">
                        "{c.remark}"
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                <button
                  type="button"
                  id={`btn-inspect-pending-${c.id}`}
                  onClick={() => onSelectCase(c)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 cursor-pointer shadow-xs transition-colors"
                >
                  View Details & History
                </button>

                <button
                  type="button"
                  id={`btn-reassign-card-${c.id}`}
                  onClick={() => onOpenReassign(c)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-1.5 text-xs font-bold text-white transition-colors shadow-xs cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  Reassign Case
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
