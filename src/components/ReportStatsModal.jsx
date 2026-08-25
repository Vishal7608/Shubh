import React from 'react';
import { X, BarChart3, TrendingUp, Sparkles, AlertTriangle, CheckCircle, Clock, Users, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { ALL_TECHS } from '../types';

export const ReportStatsModal = ({
  isOpen,
  onClose,
  cases,
}) => {
  if (!isOpen) return null;

  const totalCases = cases.length;
  const closedCases = cases.filter((c) => c.status === 'Closed');
  const redZoneCases = cases.filter((c) => c.status === 'Red Zone');
  const pendingCases = cases.filter((c) => c.status === 'Pending');
  const verificationCases = cases.filter((c) => c.status === 'Verification');
  const sameDayClosures = cases.filter((c) => c.isSameDayClosure && c.status === 'Closed');

  const sameDayRate = closedCases.length > 0
    ? Math.round((sameDayClosures.length / closedCases.length) * 100)
    : 0;

  const totalRevenueCollected = closedCases.reduce((sum, c) => {
    return sum + (c.serviceBillAmount !== undefined ? c.serviceBillAmount : c.chargeAmount);
  }, 0);

  // Per Technician breakdown
  const techStats = ALL_TECHS.map((tech) => {
    const techCases = cases.filter((c) => c.technician === tech);
    const completed = techCases.filter((c) => c.status === 'Closed').length;
    const pending = techCases.filter((c) => c.status === 'Pending' || c.status === 'Assigned').length;
    const redZone = techCases.filter((c) => c.status === 'Red Zone').length;
    const inVerify = techCases.filter((c) => c.status === 'Verification').length;
    const sameDay = techCases.filter((c) => c.isSameDayClosure && c.status === 'Closed').length;

    return {
      tech,
      total: techCases.length,
      completed,
      pending,
      redZone,
      inVerify,
      sameDay,
      completionRate: techCases.length > 0 ? Math.round((completed / techCases.length) * 100) : 0,
    };
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="my-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Service Performance & Audit Analytics</h2>
              <p className="text-xs text-slate-500">SHUBH SALES & SERVICES — Katargam Operations Overview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-6 space-y-6">
          {/* Top High-level KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Total Cases Logged</span>
              <div className="text-2xl font-bold font-mono text-slate-900">{totalCases}</div>
              <span className="text-[10px] text-slate-400">Across all records</span>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-1">
              <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-emerald-600" />
                Verified & Closed
              </span>
              <div className="text-2xl font-bold font-mono text-emerald-700">{closedCases.length}</div>
              <span className="text-[10px] text-emerald-600">{Math.round((closedCases.length / (totalCases || 1)) * 100)}% resolution rate</span>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 space-y-1">
              <span className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-blue-600" />
                Same-Day Closures
              </span>
              <div className="text-2xl font-bold font-mono text-blue-700">{sameDayClosures.length}</div>
              <span className="text-[10px] text-blue-600">{sameDayRate}% of closed cases</span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Revenue Collected</span>
              <div className="text-2xl font-bold font-mono text-slate-900">₹{totalRevenueCollected}</div>
              <span className="text-[10px] text-slate-400">Closed service billings</span>
            </div>
          </div>

          {/* Technician Breakdown Table */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-blue-600" />
                Field Technician Performance Breakdown
              </h3>
              <span className="text-xs text-slate-500 font-mono">4 Active Field Technicians</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] text-slate-500 uppercase font-semibold">
                    <th className="py-2.5 px-3">Technician</th>
                    <th className="py-2.5 px-3 text-center">Assigned</th>
                    <th className="py-2.5 px-3 text-center">Closed</th>
                    <th className="py-2.5 px-3 text-center">In Verify</th>
                    <th className="py-2.5 px-3 text-center">Red Zone</th>
                    <th className="py-2.5 px-3 text-center">Pending</th>
                    <th className="py-2.5 px-3 text-center">Same-Day</th>
                    <th className="py-2.5 px-3 text-right">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {techStats.map((stat) => (
                    <tr key={stat.tech} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-sans font-bold text-slate-800 flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[10px] text-blue-700 font-bold">
                          {stat.tech[0]}
                        </div>
                        {stat.tech}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-700">{stat.total}</td>
                      <td className="py-2.5 px-3 text-center text-emerald-700 font-bold">{stat.completed}</td>
                      <td className="py-2.5 px-3 text-center text-amber-700">{stat.inVerify}</td>
                      <td className="py-2.5 px-3 text-center">
                        {stat.redZone > 0 ? (
                          <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            {stat.redZone}
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-600">{stat.pending}</td>
                      <td className="py-2.5 px-3 text-center text-blue-700 font-semibold">{stat.sameDay}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {stat.completionRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 px-6 py-3.5 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white border border-slate-300 hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-xs"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
};
