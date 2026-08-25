import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Sliders,
  BarChart3,
  RotateCcw,
  Shield,
  User,
  Clock,
  CheckCircle,
  FileSpreadsheet,
  Download,
  Flame,
  Menu,
  X,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { ALL_TECHS } from '../types';

export const Navbar = ({
  currentUserRole,
  setCurrentUserRole,
  selectedTechnician,
  setSelectedTechnician,
  cases,
  activeView,
  setActiveView,
  onOpenNewCase,
  onOpenSettings,
  onOpenReports,
  onResetData,
  onExportCsv,
  onPerformEODSweep,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const redZoneCount = cases.filter((c) => c.status === 'Red Zone').length;
  const verificationCount = cases.filter((c) => c.status === 'Verification').length;
  const pendingCount = cases.filter((c) => c.status === 'Pending').length;
  const closedCount = cases.filter((c) => c.status === 'Closed').length;

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40 transition-colors shadow-xs">
      {/* Top Corporate Branding & Action Bar */}
      <div className="max-w-[1700px] mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between py-2.5 gap-2">
          {/* Brand & Identity */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20 ring-1 ring-blue-500/30">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                  SHUBH SALES & SERVICES
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 border border-blue-200">
                  Enterprise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden xs:block">
                Katargam Operations • Case & Billing Management
              </p>
            </div>
          </div>

          {/* Role Switcher & Laptop Quick Actions */}
          <div className="flex items-center gap-2">
            {/* Role Switcher Toggle */}
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                id="role-btn-admin"
                onClick={() => setCurrentUserRole('admin')}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  currentUserRole === 'admin'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="h-3 w-3" />
                <span className="hidden xs:inline">Admin Desk</span>
                <span className="xs:hidden">Admin</span>
              </button>

              <button
                type="button"
                id="role-btn-technician"
                onClick={() => setCurrentUserRole('technician')}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  currentUserRole === 'technician'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="h-3 w-3" />
                <span className="hidden xs:inline">Field Tech</span>
                <span className="xs:hidden">Tech</span>
              </button>
            </div>

            {/* If Technician Mode, select which technician */}
            {currentUserRole === 'technician' && (
              <div className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-blue-900">
                <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">Active:</span>
                <select
                  value={selectedTechnician}
                  onChange={(e) => setSelectedTechnician(e.target.value)}
                  className="bg-transparent font-bold text-blue-800 focus:outline-none cursor-pointer text-xs"
                >
                  {ALL_TECHS.map((tech) => (
                    <option key={tech} value={tech} className="bg-white text-slate-900">
                      {tech}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Desktop Action Buttons (Admin) */}
            {currentUserRole === 'admin' && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  id="btn-nav-new-case"
                  onClick={onOpenNewCase}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Assign Case</span>
                </button>

                <button
                  type="button"
                  id="btn-nav-settings"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  title="Configure default pricing & warranty rules"
                >
                  <Sliders className="h-3.5 w-3.5 text-blue-600" />
                  <span>Pricing</span>
                </button>

                <button
                  type="button"
                  id="btn-nav-reports"
                  onClick={onOpenReports}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  title="Performance & Financial Reports"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
                  <span>Reports</span>
                </button>

                <div className="flex items-center gap-1 border-l border-slate-200 pl-1.5">
                  <button
                    type="button"
                    onClick={onExportCsv}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    title="Export Cases Table to CSV"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onResetData}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    title="Reset to Initial Demonstration Seed Data"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Actions Drawer Toggle */}
            <div className="flex md:hidden items-center gap-1.5">
              {currentUserRole === 'admin' && (
                <button
                  type="button"
                  onClick={onOpenNewCase}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 active:bg-blue-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Assign</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:bg-slate-100 hover:bg-slate-100"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-150">
            {currentUserRole === 'technician' && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-2.5 space-y-1">
                <span className="text-[11px] font-semibold text-blue-900 block">Active Technician:</span>
                <select
                  value={selectedTechnician}
                  onChange={(e) => setSelectedTechnician(e.target.value)}
                  className="w-full rounded-md border border-blue-300 bg-white px-2.5 py-1.5 text-xs font-bold text-blue-800"
                >
                  {ALL_TECHS.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech} (Field Tech)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {currentUserRole === 'admin' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onOpenSettings();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Sliders className="h-4 w-4 text-blue-600" />
                  Pricing & Rules
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenReports();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                  Reports & KPIs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPerformEODSweep();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <Clock className="h-4 w-4 text-amber-600" />
                  EOD Shift Sweep
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportCsv();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4 text-slate-600" />
                  Export to CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            )}
          </div>
        )}

        {/* Sub-header / Status Ticker & Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-200 py-1.5 text-xs gap-2">
          {/* Main Views Navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
            <button
              type="button"
              id="tab-all-cases"
              onClick={() => setActiveView('cases')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-all shrink-0 ${
                activeView === 'cases'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Master Cases Sheet</span>
              <span className="ml-1 rounded-full bg-slate-100 px-1.5 py-0.2 font-mono text-[10px] text-slate-700 border border-slate-300">
                {cases.length}
              </span>
            </button>

            <button
              type="button"
              id="tab-pending-cases"
              onClick={() => setActiveView('pending')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-all shrink-0 ${
                activeView === 'pending'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Pending Backlog</span>
              {pendingCount > 0 && (
                <span className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.2 font-mono text-[10px] font-bold text-amber-800 border border-amber-300">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {/* Live Corporate Status Counters */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono flex-wrap">
            {redZoneCount > 0 && (
              <span className="flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 font-bold text-rose-700 border border-rose-200">
                <Flame className="h-3 w-3 text-rose-600 animate-pulse" />
                {redZoneCount} Red Zone Alert{redZoneCount > 1 ? 's' : ''}
              </span>
            )}

            {verificationCount > 0 && (
              <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 border border-amber-200">
                <Clock className="h-3 w-3 text-amber-600" />
                {verificationCount} In Verify
              </span>
            )}

            <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800 border border-emerald-200">
              <CheckCircle className="h-3 w-3 text-emerald-600" />
              {closedCount} Closed
            </span>

            {currentUserRole === 'admin' && (
              <button
                type="button"
                onClick={onPerformEODSweep}
                className="hidden lg:inline-flex items-center gap-1 text-[11px] font-sans font-medium text-slate-500 hover:text-amber-700 ml-2 transition-colors cursor-pointer"
                title="Review today's unfinished cases and carry over to Pending list"
              >
                <Clock className="h-3 w-3 text-amber-600" />
                EOD Shift Sweep
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
