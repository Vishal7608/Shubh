import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Navigation,
  FileCheck,
  Flame,
  User,
  ExternalLink,
} from 'lucide-react';
import { formatDate, getTodayDateString } from '../utils/caseRules';

export const TechnicianMobileView = ({
  technicianName,
  cases,
  onSelectCase,
}) => {
  const today = getTodayDateString();

  // Filter cases assigned to this technician
  const techCases = cases.filter((c) => c.technician === technicianName);
  const activeCases = techCases.filter((c) => c.status !== 'Closed');
  const closedCases = techCases.filter((c) => c.status === 'Closed');

  const [activeTab, setActiveTab] = useState('active');

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-6 font-sans">
      {/* Technician Profile Card Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white font-black text-lg shadow-sm shadow-blue-600/20 ring-2 ring-blue-400/30">
            {technicianName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">{technicianName}</h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 border border-blue-200">
                Field Technician
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Katargam Hub • Today: {formatDate(today)}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-2xl font-extrabold font-mono text-blue-600">{activeCases.length}</span>
          <span className="text-[10px] text-slate-500 uppercase font-semibold block">Active Visits</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'active'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Active Service Visits ({activeCases.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('closed')}
          className={`flex-1 py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'closed'
              ? 'bg-blue-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Completed Visits ({closedCases.length})</span>
        </button>
      </div>

      {/* Cases List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {(activeTab === 'active' ? activeCases : closedCases).length === 0 ? (
          <div className="col-span-full rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500 space-y-2.5 shadow-xs">
            <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600 stroke-[1.5]" />
            <p className="text-sm font-bold text-slate-800">
              {activeTab === 'active' ? 'No active cases in queue' : 'No closed cases recorded yet'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {activeTab === 'active'
                ? 'All assigned field visits have been completed for this technician.'
                : 'Completed cases verified by office administration will appear here.'}
            </p>
          </div>
        ) : (
          (activeTab === 'active' ? activeCases : closedCases).map((c) => (
            <div
              key={c.id}
              onClick={() => onSelectCase(c)}
              className={`rounded-xl border p-4 space-y-3.5 shadow-xs cursor-pointer transition-all hover:border-blue-400 hover:shadow-md flex flex-col justify-between ${
                c.status === 'Red Zone'
                  ? 'border-rose-300 bg-rose-50/60'
                  : c.status === 'Verification'
                  ? 'border-amber-300 bg-amber-50/60'
                  : c.status === 'Closed'
                  ? 'border-slate-200 bg-slate-50 opacity-90'
                  : 'border-slate-200 bg-white'
              }`}
            >
              {/* Top Row: Case ID & Status Badge */}
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600">#{c.id}</span>
                {c.status === 'Red Zone' && (
                  <span className="flex items-center gap-1 rounded-md bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 border border-rose-200 animate-pulse">
                    <Flame className="h-3 w-3 text-rose-600" />
                    Red Zone Alert
                  </span>
                )}
                {c.status === 'Verification' && (
                  <span className="flex items-center gap-1 rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 border border-amber-300">
                    <ShieldCheck className="h-3 w-3 text-amber-700" />
                    In Verification
                  </span>
                )}
                {c.status === 'Assigned' && (
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                    Assigned Today
                  </span>
                )}
                {c.status === 'Closed' && (
                  <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    Verified & Closed
                  </span>
                )}
              </div>

              {/* Customer & Task Details */}
              <div className="space-y-1.5">
                <div className="text-sm font-bold text-slate-900">{c.customerName}</div>
                <div className="text-xs text-blue-800 font-semibold flex items-center gap-2 flex-wrap">
                  <span>{c.applianceType || 'Home Water Purifier'}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-700">{c.taskType}</span>
                  {c.orderItem && (
                    <span className="rounded bg-blue-50 px-1.5 py-0.2 text-[10px] font-bold text-blue-700 border border-blue-200">
                      {c.orderItem}
                    </span>
                  )}
                  {c.inWarranty && (
                    <span className="rounded bg-indigo-50 px-1.5 py-0.2 text-[10px] font-bold text-indigo-700 border border-indigo-200">
                      In Warranty
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 flex items-start gap-1.5 pt-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{c.customerAddress}</span>
                </div>
              </div>

              {/* Quick Actions (Call, Maps, Open Case) */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  {c.customerPhone && (
                    <a
                      href={`tel:${c.customerPhone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 py-2 px-3 text-xs font-semibold transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      Call
                    </a>
                  )}

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      c.customerAddress + ', Katargam, Surat'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 px-3 text-xs font-semibold transition-colors"
                  >
                    <Navigation className="h-3.5 w-3.5 text-blue-600" />
                    Maps
                  </a>
                </div>

                <button
                  type="button"
                  id={`btn-open-tech-case-${c.id}`}
                  onClick={() => onSelectCase(c)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <FileCheck className="h-4 w-4" />
                  {c.status === 'Closed' ? 'View Service Audit Receipt' : 'Update Visit Outcome & Bill'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
