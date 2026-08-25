import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { INITIAL_CASES } from './data/initialCases';
import {
  DEFAULT_PRICING_SETTINGS,
  getTodayDateString,
  formatDate,
} from './utils/caseRules';
import { Navbar } from './components/Navbar';
import { CaseTable } from './components/CaseTable';
import { NewCaseModal } from './components/NewCaseModal';
import { CaseDetailModal } from './components/CaseDetailModal';
import { AdminSettingsModal } from './components/AdminSettingsModal';
import { ReportStatsModal } from './components/ReportStatsModal';
import { PendingCasesView } from './components/PendingCasesView';
import { ReassignModal } from './components/ReassignModal';
import { TechnicianMobileView } from './components/TechnicianMobileView';

const STORAGE_KEY_CASES = 'shubh_sales_cases_v3';
const STORAGE_KEY_PRICING = 'shubh_sales_pricing_v3';

export default function App() {
  const today = getTodayDateString();

  // 1. Cases State with LocalStorage Persistence and Backend API Sync
  const [cases, setCases] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CASES);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse saved cases:', e);
    }
    return INITIAL_CASES;
  });

  // 2. Admin Pricing Settings State with Persistence
  const [pricing, setPricing] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRICING);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse saved pricing:', e);
    }
    return DEFAULT_PRICING_SETTINGS;
  });

  // Sync with Backend API if available
  useEffect(() => {
    async function loadDataFromApi() {
      try {
        const [casesRes, pricingRes] = await Promise.allSettled([
          fetch('/api/cases'),
          fetch('/api/pricing'),
        ]);

        if (casesRes.status === 'fulfilled' && casesRes.value.ok) {
          const apiCases = await casesRes.value.json();
          if (Array.isArray(apiCases) && apiCases.length > 0) {
            setCases(apiCases);
          }
        }

        if (pricingRes.status === 'fulfilled' && pricingRes.value.ok) {
          const apiPricing = await pricingRes.value.json();
          if (apiPricing && apiPricing.businessName) {
            setPricing(apiPricing);
          }
        }
      } catch (err) {
        console.warn('API sync fallback to local storage:', err.message);
      }
    }
    loadDataFromApi();
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CASES, JSON.stringify(cases));
    } catch (e) {
      console.error('Failed to store cases:', e);
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRICING, JSON.stringify(pricing));
    } catch (e) {
      console.error('Failed to store pricing:', e);
    }
  }, [pricing]);

  // App Navigation & Role State
  const [currentUserRole, setCurrentUserRole] = useState('admin');
  const [selectedTechnician, setSelectedTechnician] = useState('Patil');
  const [activeView, setActiveView] = useState('cases');

  // Modals State
  const [selectedCase, setSelectedCase] = useState(null);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [caseToReassign, setCaseToReassign] = useState(null);
  const [globalToast, setGlobalToast] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Track window scroll for back-to-top button and header elevation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message) => {
    setGlobalToast(message);
    setTimeout(() => setGlobalToast(null), 3000);
  };

  // Handler: Add new case
  const handleAddCase = async (newCase) => {
    setCases((prev) => [newCase, ...prev]);
    showToast(`Case ${newCase.id} successfully created and assigned to ${newCase.technician}!`);

    try {
      await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCase),
      });
    } catch (err) {
      console.warn('Backend sync POST error:', err.message);
    }
  };

  // Handler: Update existing case
  const handleUpdateCase = async (updatedCase) => {
    setCases((prev) =>
      prev.map((c) => (c.id === updatedCase.id ? updatedCase : c))
    );
    setSelectedCase(updatedCase);

    try {
      await fetch(`/api/cases/${encodeURIComponent(updatedCase.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCase),
      });
    } catch (err) {
      console.warn('Backend sync PUT error:', err.message);
    }
  };

  // Handler: Reassign Case
  const handleReassignCase = async (
    caseId,
    newTechnician,
    reassignDate,
    reason
  ) => {
    const nowIso = new Date().toISOString();
    let updatedCaseObj = null;

    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          const oldTech = c.technician;
          updatedCaseObj = {
            ...c,
            technician: newTechnician,
            reassignedFrom: oldTech,
            reassignedDate: reassignDate,
            reassignReason: reason,
            status: 'Assigned',
            history: [
              ...c.history,
              {
                id: `h-${Date.now()}`,
                timestamp: nowIso,
                action: `Case Reassigned to ${newTechnician}`,
                performedBy: 'Admin',
                note: reason
                  ? `Reassigned from ${oldTech} to ${newTechnician}. Reason: ${reason}`
                  : `Reassigned from ${oldTech} to ${newTechnician} for ${formatDate(reassignDate)}.`,
              },
            ],
          };
          return updatedCaseObj;
        }
        return c;
      })
    );

    showToast(`Case ${caseId} reassigned to ${newTechnician}.`);

    if (updatedCaseObj) {
      try {
        await fetch(`/api/cases/${encodeURIComponent(caseId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedCaseObj),
        });
      } catch (err) {
        console.warn('Backend sync Reassign PUT error:', err.message);
      }
    }
  };

  // Trigger reassign modal from detail or table
  const handleOpenReassignModal = (caseItem) => {
    setCaseToReassign(caseItem);
    setIsReassignModalOpen(true);
  };

  // Handler: Perform End-of-Day Sweep (Carry over incomplete cases to Pending)
  const handlePerformEODSweep = () => {
    const unfinished = cases.filter(
      (c) => c.status === 'Assigned' || c.status === 'Red Zone'
    );

    if (unfinished.length === 0) {
      showToast('All active cases are already verified and closed or pending.');
      return;
    }

    const nowIso = new Date().toISOString();
    const updatedList = cases.map((c) => {
      if (c.status === 'Assigned' || c.status === 'Red Zone') {
        const upd = {
          ...c,
          status: 'Pending',
          history: [
            ...c.history,
            {
              id: `h-${Date.now()}`,
              timestamp: nowIso,
              action: 'Carried Over to Pending (EOD Sweep)',
              performedBy: 'Admin Shift Closer',
              note: 'Shift ended. Case automatically queued for reassignment.',
            },
          ],
        };
        // Background sync to API
        fetch(`/api/cases/${encodeURIComponent(c.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(upd),
        }).catch(() => {});
        return upd;
      }
      return c;
    });

    setCases(updatedList);
    showToast(`${unfinished.length} unfinished case(s) moved to Pending list.`);
    setActiveView('pending');
  };

  // Handler: Reset Data to seed
  const handleResetData = async () => {
    if (window.confirm('Reset all cases back to initial demonstration seed data?')) {
      setCases(INITIAL_CASES);
      setPricing(DEFAULT_PRICING_SETTINGS);
      localStorage.removeItem(STORAGE_KEY_CASES);
      localStorage.removeItem(STORAGE_KEY_PRICING);
      showToast('Reset data back to initial Katargam demo set.');

      try {
        await fetch('/api/reset', { method: 'POST' });
      } catch (err) {
        console.warn('Backend reset call:', err.message);
      }
    }
  };

  // Handler: Export CSV
  const handleExportCsv = () => {
    const headers = [
      'Case ID',
      'Customer Name',
      'Customer Phone',
      'Customer Address',
      'Appliance',
      'Technician',
      'Task Type',
      'Complaint Date',
      'Assign Date',
      'Completion Date',
      'Charge Type',
      'Charge Amount',
      'Warranty',
      'Device Bill Ref',
      'Service Bill Amount',
      'Status',
      'Visit Outcome',
      'Same Day Closure',
      'Closed By',
    ];

    const rows = cases.map((c) => [
      c.id,
      `"${c.customerName}"`,
      `"${c.customerPhone}"`,
      `"${c.customerAddress.replace(/"/g, '""')}"`,
      `"${c.applianceType || ''}"`,
      c.technician,
      `"${c.taskType}"`,
      c.complaintDate,
      c.assignDate,
      c.completionDate || '',
      c.chargeType,
      c.chargeAmount,
      c.warrantyStatus,
      `"${c.deviceBillReference || ''}"`,
      c.serviceBillAmount || 0,
      c.status,
      `"${c.visitOutcome || ''}"`,
      c.isSameDayClosure ? 'Yes' : 'No',
      `"${c.closedBy || ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SHUBH_SALES_CASES_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV spreadsheet download initiated.');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50/60 text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Navbar Header */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-xs">
        <Navbar
          currentUserRole={currentUserRole}
          setCurrentUserRole={setCurrentUserRole}
          selectedTechnician={selectedTechnician}
          setSelectedTechnician={setSelectedTechnician}
          cases={cases}
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenNewCase={() => setIsNewCaseModalOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenReports={() => setIsReportsModalOpen(true)}
          onResetData={handleResetData}
          onExportCsv={handleExportCsv}
          onPerformEODSweep={handlePerformEODSweep}
        />
      </div>

      {/* Global Corporate Toast Alert */}
      {globalToast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl border border-blue-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200 ring-1 ring-blue-500/20">
          <span className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />
          <span>{globalToast}</span>
        </div>
      )}

      {/* Main Content Area - Full Website Scrolling Flow */}
      <main className="w-full max-w-[1700px] mx-auto px-2.5 sm:px-4 lg:px-6 pt-3 pb-16 sm:pb-20 flex-1 flex flex-col min-w-0">
        {currentUserRole === 'technician' ? (
          // Technician Focused View
          <div className="w-full min-w-0">
            <TechnicianMobileView
              technicianName={selectedTechnician}
              cases={cases}
              onSelectCase={(c) => setSelectedCase(c)}
            />
          </div>
        ) : (
          // Admin View: Table or Pending view
          <div className="w-full flex-1 flex flex-col min-w-0">
            {activeView === 'cases' && (
              <CaseTable
                cases={cases}
                pricing={pricing}
                onSelectCase={(c) => setSelectedCase(c)}
                onOpenNewCase={() => setIsNewCaseModalOpen(true)}
                onAddCase={handleAddCase}
                onUpdateCase={handleUpdateCase}
              />
            )}

            {activeView === 'pending' && (
              <div className="w-full min-w-0">
                <PendingCasesView
                  cases={cases}
                  onSelectCase={(c) => setSelectedCase(c)}
                  onOpenReassign={(c) => handleOpenReassignModal(c)}
                  onPerformEODSweep={handlePerformEODSweep}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Smooth Scroll to Top Quick Action */}
      {showScrollTop && (
        <button
          type="button"
          id="btn-scroll-to-top"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl hover:bg-blue-700 active:scale-95 transition-all duration-200 ring-2 ring-white cursor-pointer group"
          title="Scroll to Top of Page"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5 transition-transform group-hover:-translate-y-0.5" />
        </button>
      )}

      {/* Corporate Status Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white px-3 sm:px-6 py-3 text-center text-[11px] text-slate-500">
        <div className="max-w-[1700px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="truncate">
            © 2026 <strong>{pricing.businessName}</strong> • {pricing.locationArea} • Enterprise Service Desk
          </span>
          <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
            <span className="flex items-center gap-1 text-emerald-600 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Live Operations Online
            </span>
            <span className="hidden md:inline">Helpline: {pricing.contactPhone}</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {/* 1. New Case Quick-Add Modal */}
      <NewCaseModal
        isOpen={isNewCaseModalOpen}
        onClose={() => setIsNewCaseModalOpen(false)}
        existingCases={cases}
        pricing={pricing}
        onAddCase={handleAddCase}
      />

      {/* 2. Case Detail & Verification Panel */}
      <CaseDetailModal
        isOpen={Boolean(selectedCase)}
        onClose={() => setSelectedCase(null)}
        caseItem={selectedCase}
        pricing={pricing}
        currentUserRole={currentUserRole}
        currentTechnicianName={selectedTechnician}
        onUpdateCase={handleUpdateCase}
        onReassignCase={
          currentUserRole === 'admin'
            ? (c) => {
                setSelectedCase(null);
                handleOpenReassignModal(c);
              }
            : undefined
        }
      />

      {/* 3. Reassign Modal */}
      <ReassignModal
        isOpen={isReassignModalOpen}
        onClose={() => {
          setIsReassignModalOpen(false);
          setCaseToReassign(null);
        }}
        caseItem={caseToReassign}
        onReassign={handleReassignCase}
      />

      {/* 4. Admin Pricing Settings Modal */}
      <AdminSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        pricing={pricing}
        onSavePricing={async (newPricing) => {
          setPricing(newPricing);
          showToast('Updated standard service rates and metadata.');
          try {
            await fetch('/api/pricing', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newPricing),
            });
          } catch (err) {
            console.warn('Backend sync Pricing POST error:', err.message);
          }
        }}
      />

      {/* 5. Performance Reports Modal */}
      <ReportStatsModal
        isOpen={isReportsModalOpen}
        onClose={() => setIsReportsModalOpen(false)}
        cases={cases}
      />
    </div>
  );
}
