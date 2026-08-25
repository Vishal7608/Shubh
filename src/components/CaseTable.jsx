import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowUpDown,
  User,
  Calendar,
  FileSpreadsheet,
  Plus,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Package,
  Layers,
  Wrench,
  Hash,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Edit3,
  Check,
  LayoutGrid,
  Table as TableIcon,
  Download,
  Printer,
  Phone,
  MapPin,
  SlidersHorizontal,
  ArrowLeft,
  X,
  FileText,
} from 'lucide-react';
import { ALL_TECHS } from '../types';
import {
  formatDate,
  getTodayDateString,
  deriveChargeType,
  evaluateVerificationRules,
  calculateDefaultCharge,
} from '../utils/caseRules';
import { EditAssignedCaseModal } from './EditAssignedCaseModal';

const ALL_STATUSES = ['Assigned', 'Red Zone', 'Verification', 'Closed', 'Pending'];
const ALL_TASKS = [
  'Installation',
  'Order',
  'Complain',
];

export const CaseTable = ({
  cases = [],
  pricing,
  selectedTechnicianFilter = 'ALL',
  onSelectCase,
  onOpenNewCase,
  onAddCase,
  onUpdateCase,
}) => {
  const today = getTodayDateString();

  const [searchQuery, setSearchQuery] = useState('');
  const [techFilter, setTechFilter] = useState(selectedTechnicianFilter);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [taskFilter, setTaskFilter] = useState('ALL');
  const [warrantyFilter, setWarrantyFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [sortField, setSortField] = useState('id');
  const [sortAsc, setSortAsc] = useState(false);

  // View Mode & Density
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [rowDensity, setRowDensity] = useState('comfortable'); // 'comfortable' | 'compact'
  const tableContainerRef = useRef(null);

  // Edit Assigned Case Modal State
  const [editingCase, setEditingCase] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Inline Excel Fast Row Entry State (matching New Case Modal fields)
  const [showInlineExcelRow, setShowInlineExcelRow] = useState(true);
  const [inlineCaseId, setInlineCaseId] = useState('');
  const [inlineCustomerName, setInlineCustomerName] = useState('');
  const [inlineAssignDate, setInlineAssignDate] = useState(today);
  const [inlineComplaintDate, setInlineComplaintDate] = useState(today);
  const [inlineTech, setInlineTech] = useState('Patil');
  const [inlineTask, setInlineTask] = useState('Complain');
  const [inlineOrderItem, setInlineOrderItem] = useState('GKK');
  const [inlineWarranty, setInlineWarranty] = useState('No');
  const [inlineComplaintIssue, setInlineComplaintIssue] = useState('');
  const [inlineRowError, setInlineRowError] = useState(null);

  const inlineCaseIdInputRef = useRef(null);

  // Sync prop filter changes
  useEffect(() => {
    if (selectedTechnicianFilter !== 'ALL') {
      setTechFilter(selectedTechnicianFilter);
    }
  }, [selectedTechnicianFilter]);

  // Update default task behavior
  const handleInlineTaskChange = (t) => {
    setInlineTask(t);
    if (t === 'Installation') {
      setInlineWarranty('Yes');
    }
  };

  // Submit Inline Excel Row
  const handleAddInlineRow = (e) => {
    if (e) e.preventDefault();
    setInlineRowError(null);

    const cleanId = inlineCaseId.trim();
    if (!cleanId) {
      setInlineRowError('Please enter a Case ID (e.g. 5156429)');
      inlineCaseIdInputRef.current?.focus();
      return;
    }

    // Check duplicate
    if (cases.some((c) => c.id.trim().toLowerCase() === cleanId.toLowerCase())) {
      setInlineRowError(`Case ID "${cleanId}" already exists in records!`);
      return;
    }

    if (!inlineCustomerName.trim()) {
      setInlineRowError('Please enter Customer Name');
      return;
    }

    const isOrder = inlineTask === 'Order' || inlineTask === 'Order [What they do ggk replace or sf]';
    const isComplain = inlineTask === 'Complain';
    const effectiveWarranty = inlineTask === 'Installation' ? 'Yes' : inlineWarranty;
    const finalCharge = calculateDefaultCharge(inlineTask, isOrder ? inlineOrderItem : undefined, effectiveWarranty, pricing);

    const newCase = {
      id: cleanId,
      customerName: inlineCustomerName.trim(),
      customerPhone: '—',
      customerAddress: 'Katargam, Surat',
      applianceType: 'Appliance Service',
      technician: inlineTech,
      taskType: inlineTask,
      orderItem: isOrder ? inlineOrderItem : undefined,
      complaintIssue: isComplain && inlineComplaintIssue.trim() ? inlineComplaintIssue.trim() : undefined,
      complaintDate: inlineComplaintDate || today,
      assignDate: inlineAssignDate || today,
      chargeType: deriveChargeType(inlineTask),
      chargeAmount: finalCharge,
      warrantyStatus: effectiveWarranty,
      inWarranty: effectiveWarranty === 'Yes',
      status: 'Assigned',
      history: [
        {
          id: `h-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'Case Assigned via Direct Table Row',
          performedBy: 'Admin',
          note: `Assigned to ${inlineTech} for ${inlineTask}${isOrder ? ` [${inlineOrderItem}]` : ''}${isComplain && inlineComplaintIssue ? ` (Issue: ${inlineComplaintIssue})` : ''} (${effectiveWarranty === 'Yes' ? 'In-Warranty' : 'Out-of-Warranty'}, Charge: ₹${finalCharge})`,
        },
      ],
    };

    if (onAddCase) {
      onAddCase(newCase);
    }

    // Reset inline form
    setInlineCaseId('');
    setInlineCustomerName('');
    setInlineComplaintIssue('');
    setInlineRowError(null);

    // Re-focus on Case ID cell
    setTimeout(() => {
      inlineCaseIdInputRef.current?.focus();
    }, 50);
  };

  // Update warranty status directly in table row
  const handleUpdateWarranty = (caseItem, newWarranty) => {
    if (!onUpdateCase) return;

    const currentTask = caseItem.completedTaskType || caseItem.taskType;
    const currentItem = caseItem.completedOrderItem || caseItem.orderItem;
    const recalculatedCharge = calculateDefaultCharge(
      currentTask,
      currentItem,
      newWarranty,
      pricing
    );

    const nowIso = new Date().toISOString();
    const updatedCase = {
      ...caseItem,
      warrantyStatus: newWarranty,
      inWarranty: newWarranty === 'Yes',
      chargeAmount: recalculatedCharge,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Warranty Status Updated',
          performedBy: 'Admin',
          note: `Warranty status updated to "${newWarranty === 'Yes' ? 'In-Warranty' : 'Out-of-Warranty'}". Charge updated to ₹${recalculatedCharge}.`,
        },
      ],
    };

    onUpdateCase(updatedCase);
  };

  // Update technician actual task action in table
  const handleUpdateTechnicianAction = (
    caseItem,
    newCompletedTask,
    newOrderItem
  ) => {
    if (!onUpdateCase) return;

    const isOrder =
      newCompletedTask === 'Order' ||
      newCompletedTask === 'Order [What they do ggk replace or sf]' ||
      newCompletedTask === 'Order & Replacement';
    const effectiveOrderItem = isOrder
      ? (newOrderItem || caseItem.completedOrderItem || caseItem.orderItem || 'GKK1')
      : undefined;

    const isMatchingAssigned =
      caseItem.taskType === newCompletedTask &&
      (!isOrder || (caseItem.orderItem || 'GKK1') === effectiveOrderItem);

    const nowIso = new Date().toISOString();
    const updatedCase = {
      ...caseItem,
      completedTaskType: newCompletedTask,
      completedOrderItem: effectiveOrderItem,
      visitOutcome: isMatchingAssigned
        ? 'Completed exactly as assigned'
        : 'Not completed as assigned',
      // If deviated and not yet closed/verified, flag Red Zone so verification can be completed properly
      status:
        !isMatchingAssigned && caseItem.status !== 'Closed' && caseItem.status !== 'Verification'
          ? 'Red Zone'
          : isMatchingAssigned && caseItem.status === 'Red Zone'
          ? 'Assigned'
          : caseItem.status,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Technician Task Action Updated',
          performedBy: 'Admin',
          note: `Technician actual work updated to "${newCompletedTask}"${
            effectiveOrderItem ? ` [${effectiveOrderItem}]` : ''
          } (Assigned was: "${caseItem.taskType}")${
            !isMatchingAssigned
              ? ' — Deviation recorded (Machine problem different from assigned task)'
              : ' — Matched assigned task'
          }`,
        },
      ],
    };

    onUpdateCase(updatedCase);
  };

  // Update which technician's app closed this task (Live editable enum)
  const handleUpdateClosedByTech = (caseItem, techName) => {
    if (!onUpdateCase) return;
    const nowIso = new Date().toISOString();
    const isCleared = !techName || techName.trim() === '';
    const updatedCase = {
      ...caseItem,
      closedByTechnician: isCleared ? undefined : techName,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Closed In Tech App Updated',
          performedBy: 'Admin',
          note: isCleared
            ? 'Removed closed technician app assignment.'
            : `Task closure app recorded as Technician ${techName}.`,
        },
      ],
    };

    onUpdateCase(updatedCase);
  };

  // Filter & Sort Logic
  const filteredCases = useMemo(() => {
    return cases
      .filter((c) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchId = c.id.toLowerCase().includes(q);
          const matchName = c.customerName.toLowerCase().includes(q);
          const matchTech = c.technician.toLowerCase().includes(q);
          const matchClosedTech = (c.closedByTechnician || '').toLowerCase().includes(q);
          const matchTask = c.taskType.toLowerCase().includes(q);
          const matchCompletedTask = (c.completedTaskType || '').toLowerCase().includes(q);
          const matchOrderItem = (c.orderItem || '').toLowerCase().includes(q);
          const matchDate = c.assignDate.includes(q) || c.complaintDate.includes(q);
          if (
            !matchId &&
            !matchName &&
            !matchTech &&
            !matchClosedTech &&
            !matchTask &&
            !matchCompletedTask &&
            !matchOrderItem &&
            !matchDate
          ) {
            return false;
          }
        }

        // Tech filter
        if (techFilter !== 'ALL' && c.technician !== techFilter) {
          return false;
        }

        // Status filter
        if (statusFilter !== 'ALL' && c.status !== statusFilter) {
          return false;
        }

        // Task filter
        if (taskFilter !== 'ALL' && c.taskType !== taskFilter && c.completedTaskType !== taskFilter) {
          return false;
        }

        // Warranty filter
        if (warrantyFilter === 'IN_WARRANTY') {
          if (c.warrantyStatus !== 'Yes' && !c.inWarranty) return false;
        } else if (warrantyFilter === 'OUT_WARRANTY') {
          if (c.warrantyStatus === 'Yes' || c.inWarranty) return false;
        }

        // Date filter
        if (dateFilter === 'TODAY' && c.assignDate !== today) {
          return false;
        }
        if (dateFilter === 'YESTERDAY') {
          const yesterdayDate = new Date();
          yesterdayDate.setDate(yesterdayDate.getDate() - 1);
          const yDateStr = yesterdayDate.toISOString().split('T')[0];
          if (c.assignDate !== yDateStr && !c.id.includes('20260821')) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        let valA = '';
        let valB = '';

        if (sortField === 'id') {
          valA = a.id;
          valB = b.id;
        } else if (sortField === 'customer') {
          valA = a.customerName;
          valB = b.customerName;
        } else if (sortField === 'assignDate') {
          valA = a.assignDate;
          valB = b.assignDate;
        } else if (sortField === 'complaintDate') {
          valA = a.complaintDate;
          valB = b.complaintDate;
        } else if (sortField === 'task') {
          valA = a.taskType + (a.orderItem || '');
          valB = b.taskType + (b.orderItem || '');
        } else if (sortField === 'warranty') {
          valA = a.warrantyStatus || (a.inWarranty ? 'Yes' : 'No');
          valB = b.warrantyStatus || (b.inWarranty ? 'Yes' : 'No');
        } else if (sortField === 'completedTask') {
          valA = (a.completedTaskType || a.taskType) + (a.completedOrderItem || a.orderItem || '');
          valB = (b.completedTaskType || b.taskType) + (b.completedOrderItem || b.orderItem || '');
        } else if (sortField === 'tech') {
          valA = a.technician;
          valB = b.technician;
        } else if (sortField === 'closedByTech') {
          valA = a.closedByTechnician || '';
          valB = b.closedByTechnician || '';
        } else if (sortField === 'charge') {
          valA = a.chargeAmount;
          valB = b.chargeAmount;
          return sortAsc ? valA - valB : valB - valA;
        } else if (sortField === 'status') {
          valA = a.status;
          valB = b.status;
        }

        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [cases, searchQuery, techFilter, statusFilter, taskFilter, warrantyFilter, dateFilter, sortField, sortAsc, today]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Status color chip renderer
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Red Zone':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200">
            <Flame className="h-3 w-3 text-rose-600 animate-pulse" />
            Red Zone
          </span>
        );
      case 'Verification':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
            <ShieldCheck className="h-3 w-3 text-amber-600" />
            Verification
          </span>
        );
      case 'Closed':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Closed
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200">
            <Clock className="h-3 w-3 text-slate-500" />
            Pending EOD
          </span>
        );
      case 'Assigned':
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
            <Clock className="h-3 w-3 text-blue-600" />
            Assigned
          </span>
        );
    }
  };

  // Computed metrics on filtered cases
  const totalFilteredRevenue = useMemo(() => {
    return filteredCases.reduce((sum, c) => sum + (Number(c.chargeAmount) || 0), 0);
  }, [filteredCases]);

  const filteredInWarrantyCount = useMemo(() => {
    return filteredCases.filter((c) => c.inWarranty || c.warrantyStatus === 'Yes').length;
  }, [filteredCases]);

  const filteredRedZoneCount = useMemo(() => {
    return filteredCases.filter((c) => c.status === 'Red Zone').length;
  }, [filteredCases]);

  const filteredPendingCount = useMemo(() => {
    return filteredCases.filter((c) => c.status === 'Pending').length;
  }, [filteredCases]);

  // Active filters check & clear
  const hasActiveFilters =
    searchQuery !== '' ||
    techFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    taskFilter !== 'ALL' ||
    warrantyFilter !== 'ALL' ||
    dateFilter !== 'ALL';

  const clearAllFilters = () => {
    setSearchQuery('');
    setTechFilter('ALL');
    setStatusFilter('ALL');
    setTaskFilter('ALL');
    setWarrantyFilter('ALL');
    setDateFilter('ALL');
  };

  const scrollTable = (direction) => {
    if (tableContainerRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      tableContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Row navigation state for right-side control dock
  const [scrollState, setScrollState] = useState({
    isAtTop: true,
    isAtBottom: false,
    startRow: 1,
    endRow: Math.min(6, cases.length),
    totalRows: cases.length,
  });

  const holdTimerRef = useRef(null);
  const holdIntervalRef = useRef(null);

  // Automatically track currently visible rows and scroll boundaries
  const updateScrollState = useCallback(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    const total = filteredCases.length;
    if (total === 0) {
      setScrollState({
        isAtTop: true,
        isAtBottom: true,
        startRow: 0,
        endRow: 0,
        totalRows: 0,
      });
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = container;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const isAtTop = scrollTop <= 4;
    const isAtBottom = maxScroll <= 4 || scrollTop >= maxScroll - 6;

    const tbody = container.querySelector('tbody');
    const rowEls = tbody ? Array.from(tbody.querySelectorAll('tr')) : [];

    if (rowEls.length === 0) {
      setScrollState({
        isAtTop: true,
        isAtBottom: true,
        startRow: 0,
        endRow: 0,
        totalRows: total,
      });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const thead = container.querySelector('thead');
    const theadHeight = thead ? thead.offsetHeight : 44;
    const visibleTop = containerRect.top + theadHeight;
    const visibleBottom = containerRect.bottom;

    let firstVisible = -1;
    let lastVisible = -1;

    rowEls.forEach((row, idx) => {
      const rect = row.getBoundingClientRect();
      if (rect.bottom > visibleTop + 6 && rect.top < visibleBottom - 6) {
        if (firstVisible === -1) firstVisible = idx + 1;
        lastVisible = idx + 1;
      }
    });

    if (firstVisible === -1) firstVisible = 1;
    if (lastVisible === -1) lastVisible = Math.min(6, total);

    if (isAtTop) firstVisible = 1;
    if (isAtBottom) lastVisible = total;

    setScrollState({
      isAtTop,
      isAtBottom,
      startRow: firstVisible,
      endRow: lastVisible,
      totalRows: total,
    });
  }, [filteredCases.length]);

  // Sync scroll state on table scroll and resize
  useEffect(() => {
    updateScrollState();
    const container = tableContainerRef.current;
    if (container) {
      container.addEventListener('scroll', updateScrollState, { passive: true });
      window.addEventListener('resize', updateScrollState, { passive: true });
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', updateScrollState);
      }
      window.removeEventListener('resize', updateScrollState);
      clearTimeout(holdTimerRef.current);
      clearInterval(holdIntervalRef.current);
    };
  }, [updateScrollState]);

  // Scroll table upward / downward by ~2 rows (approx 100px)
  const scrollRowsStep = (direction) => {
    const container = tableContainerRef.current;
    if (!container) return;
    const delta = direction === 'up' ? -100 : 100;
    container.scrollBy({ top: delta, behavior: 'smooth' });
  };

  // Hold to continuously scroll rows
  const handleStartHold = (direction, e) => {
    if (e && e.cancelable) {
      e.preventDefault();
    }
    scrollRowsStep(direction);

    clearTimeout(holdTimerRef.current);
    clearInterval(holdIntervalRef.current);

    holdTimerRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        const container = tableContainerRef.current;
        if (!container) return;
        const delta = direction === 'up' ? -65 : 65;
        container.scrollBy({ top: delta, behavior: 'auto' });
      }, 50);
    }, 260);
  };

  const handleStopHold = () => {
    clearTimeout(holdTimerRef.current);
    clearInterval(holdIntervalRef.current);
  };

  // Export filtered subset to CSV
  const handleExportFilteredCsv = () => {
    const headers = [
      'Case ID',
      'Customer Name',
      'Phone',
      'Appliance Type',
      'Technician',
      'Closed In Tech App',
      'Assigned Task',
      'Complaint Date',
      'Assign Date',
      'Completion Date',
      'Charge Type',
      'Charge Amount',
      'Warranty Status',
      'Technician Action Done',
      'Status',
    ];

    const rows = filteredCases.map((c) => [
      c.id,
      `"${c.customerName}"`,
      `"${c.customerPhone || ''}"`,
      `"${c.applianceType || ''}"`,
      c.technician,
      c.closedByTechnician || '',
      `"${c.taskType}"`,
      c.complaintDate,
      c.assignDate,
      c.completionDate || '',
      c.chargeType,
      c.chargeAmount,
      c.warrantyStatus,
      `"${c.completedTaskType || c.taskType}"`,
      c.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SHUBH_SALES_FILTERED_CASES_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 font-sans text-xs w-full min-w-0">
      {/* Search & Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white px-3 sm:px-4 py-3 space-y-3 shadow-xs">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              id="input-table-search"
              placeholder="Search by Case ID, Customer Name, Technician, Task..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowInlineExcelRow(!showInlineExcelRow)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                showInlineExcelRow
                  ? 'border-blue-300 bg-blue-50 text-blue-700 ring-1 ring-blue-500/20'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title="Toggle Quick Row Entry"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-blue-600" />
              <span>{showInlineExcelRow ? 'Fast Entry Bar Active' : '+ Fast Entry Bar'}</span>
            </button>

            <button
              id="btn-open-new-case-modal"
              onClick={onOpenNewCase}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Assign New Case</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 text-xs">
          <span className="text-slate-600 text-[11px] font-semibold flex items-center gap-1">
            <Filter className="h-3 w-3 text-slate-500" /> Filters:
          </span>

          {/* Status Tabs */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] overflow-x-auto max-w-full">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({cases.length})
            </button>
            {ALL_STATUSES.map((st) => {
              const count = cases.filter((c) => c.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2 py-1 rounded-md font-medium transition-colors ${
                    statusFilter === st
                      ? 'bg-blue-600 text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>

          {/* Technician Filter */}
          <select
            id="filter-technician"
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Technicians ({ALL_TECHS.length})</option>
            {ALL_TECHS.map((tech) => (
              <option key={tech} value={tech}>
                {tech}
              </option>
            ))}
          </select>

          {/* Task Filter */}
          <select
            id="filter-task-type"
            value={taskFilter}
            onChange={(e) => setTaskFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Tasks</option>
            <option value="Installation">1. Installation (₹0 Free)</option>
            <option value="Order">2. Order [GKK/SF] (₹400 / ₹125)</option>
            <option value="Complain">3. Complain (₹400)</option>
          </select>

          {/* Warranty Filter */}
          <select
            id="filter-warranty"
            value={warrantyFilter}
            onChange={(e) => setWarrantyFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Warranties</option>
            <option value="IN_WARRANTY">In Warranty Only</option>
            <option value="OUT_WARRANTY">Out of Warranty Only</option>
          </select>

          {/* Date Filter */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] sm:ml-auto">
            <button
              onClick={() => setDateFilter('TODAY')}
              className={`px-2.5 py-1 rounded-md font-semibold ${
                dateFilter === 'TODAY'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setDateFilter('YESTERDAY')}
              className={`px-2.5 py-1 rounded-md font-semibold ${
                dateFilter === 'YESTERDAY'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => setDateFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-semibold ${
                dateFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Time
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Container styled like Corporate Spreadsheet */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden font-sans">
        {/* Table Top Metadata Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between border-b border-slate-200 bg-slate-50 px-3 sm:px-4 py-2.5 gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-blue-600" />
            <span className="font-bold text-xs uppercase tracking-wider text-slate-800">
              Operations Master Records
            </span>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 font-mono border border-blue-200">
              {filteredCases.length} {filteredCases.length === 1 ? 'Case' : 'Cases'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-[11px] font-sans text-slate-600 flex-wrap">
            {/* Vertical Row Scroll Quick Assist */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
              <span className="text-[10px] text-slate-500 px-1 font-medium hidden sm:inline">
                Scroll Rows:
              </span>
              <button
                type="button"
                onClick={() => scrollTableRows('up')}
                className="p-1 rounded bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors"
                title="Scroll Table Rows Up (Previous Rows)"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTableRows('down')}
                className="p-1 rounded bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors"
                title="Scroll Table Rows Down (Next Rows)"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTableRows('top')}
                className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors hidden md:inline-block"
                title="Jump to Top Row (Row 1)"
              >
                Top
              </button>
              <button
                type="button"
                onClick={() => scrollTableRows('bottom')}
                className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors hidden md:inline-block"
                title="Jump to Bottom Row (Row 10)"
              >
                End
              </button>
            </div>

            {/* Horizontal Scroll Quick Assist */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
              <span className="text-[10px] text-slate-500 px-1 font-medium hidden sm:inline">
                Scroll Columns:
              </span>
              <button
                type="button"
                onClick={() => scrollTable('left')}
                className="p-1 rounded bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors"
                title="Scroll Table Left"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTable('right')}
                className="p-1 rounded bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 cursor-pointer transition-colors"
                title="Scroll Table Right"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 1. Fast Excel Quick Inline Entry Bar */}
        {showInlineExcelRow && (
          <div className="border-b border-blue-200 bg-blue-50/60 p-3 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-blue-900">
              <span className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-600 text-white shadow-2xs">
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>Fast Case Entry Row</span>
                <span className="text-[11px] font-normal text-slate-500 hidden sm:inline">
                  (Direct table assignment without opening modal)
                </span>
              </span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[11px] font-bold font-mono text-blue-700 border border-blue-200 shadow-2xs">
                  Policy Fee: ₹{calculateDefaultCharge(inlineTask, inlineOrderItem, inlineTask === 'Installation' ? 'Yes' : inlineWarranty, pricing)}
                </span>
                {inlineRowError && (
                  <span className="text-rose-600 font-semibold text-xs animate-pulse">
                    ⚠️ {inlineRowError}
                  </span>
                )}
              </div>
            </div>

            <form
              onSubmit={handleAddInlineRow}
              className="flex flex-wrap items-end gap-2.5 text-xs font-sans"
            >
              {/* 1. Case ID */}
              <div className="min-w-[140px] flex-1">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Case ID / Ticket *
                </label>
                <input
                  ref={inlineCaseIdInputRef}
                  type="text"
                  id="inline-input-case-id"
                  required
                  placeholder="e.g. 5156429"
                  value={inlineCaseId}
                  onChange={(e) => {
                    setInlineCaseId(e.target.value);
                    if (inlineRowError) setInlineRowError(null);
                  }}
                  className="w-full rounded-lg border border-blue-300 bg-white px-3 py-1.5 font-mono text-xs font-bold text-blue-900 placeholder-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 focus:outline-none shadow-2xs"
                />
              </div>

              {/* 2. Customer Name */}
              <div className="min-w-[160px] flex-1">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Customer Name *
                </label>
                <input
                  type="text"
                  id="inline-input-cust-name"
                  required
                  placeholder="e.g. Pravinbhai Patel"
                  value={inlineCustomerName}
                  onChange={(e) => setInlineCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 focus:outline-none shadow-2xs"
                />
              </div>

              {/* 3. Assign Date */}
              <div className="w-[130px]">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Assign Date
                </label>
                <input
                  type="date"
                  value={inlineAssignDate}
                  onChange={(e) => setInlineAssignDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none shadow-2xs"
                />
              </div>

              {/* 4. Complaint Date */}
              <div className="w-[130px]">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Complaint Date
                </label>
                <input
                  type="date"
                  max={today}
                  value={inlineComplaintDate}
                  onChange={(e) => setInlineComplaintDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none shadow-2xs"
                />
              </div>

              {/* 5. Select Task */}
              <div className="min-w-[160px]">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Select Task
                </label>
                <select
                  id="inline-select-task"
                  value={inlineTask}
                  onChange={(e) => handleInlineTaskChange(e.target.value)}
                  className="w-full rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 text-xs font-bold text-blue-900 focus:border-blue-600 focus:outline-none shadow-2xs cursor-pointer"
                >
                  <option value="Installation">1. Installation (Free)</option>
                  <option value="Order">2. Order (GKK / SF)</option>
                  <option value="Complain">3. Complain (₹400)</option>
                </select>
              </div>

              {/* If Order: Sub-select for GKK / SF */}
              {(inlineTask === 'Order' || inlineTask === 'Order [What they do ggk replace or sf]') && (
                <div className="w-[100px]">
                  <label className="block text-[10px] font-bold text-blue-800 mb-1 uppercase tracking-wider">
                    Order Item
                  </label>
                  <select
                    id="inline-select-order-item"
                    value={inlineOrderItem}
                    onChange={(e) => setInlineOrderItem(e.target.value)}
                    className="w-full rounded-lg border border-blue-400 bg-blue-50 px-2 py-1.5 text-xs font-bold text-blue-900 focus:border-blue-600 focus:outline-none shadow-2xs cursor-pointer"
                  >
                    <option value="GKK">GKK</option>
                    <option value="SF">SF</option>
                  </select>
                </div>
              )}

              {/* 6. In Warranty / Out of Warranty Selector */}
              <div className="w-[130px]">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Warranty
                </label>
                <select
                  id="inline-select-warranty"
                  value={inlineTask === 'Installation' ? 'Yes' : inlineWarranty}
                  disabled={inlineTask === 'Installation'}
                  onChange={(e) => setInlineWarranty(e.target.value)}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-bold focus:outline-none transition-colors shadow-2xs ${
                    (inlineTask === 'Installation' ? 'Yes' : inlineWarranty) === 'Yes'
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800 focus:border-emerald-600'
                      : 'border-slate-300 bg-white text-slate-800 focus:border-blue-500'
                  } ${inlineTask === 'Installation' ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <option value="Yes">In Warranty</option>
                  <option value="No">Out Warranty</option>
                </select>
              </div>

              {/* 7. Technician */}
              <div className="w-[120px]">
                <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Technician
                </label>
                <select
                  id="inline-select-tech"
                  value={inlineTech}
                  onChange={(e) => setInlineTech(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none shadow-2xs cursor-pointer"
                >
                  {ALL_TECHS.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
                </select>
              </div>

              {/* 8. Assign Button */}
              <div className="w-[110px]">
                <button
                  type="submit"
                  id="btn-assign-inline-row"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                  title="Assign Case (Enter)"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>Assign</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2. Flat Corporate Grid Table with Independent Vertical & Horizontal Scrolling and Always-Visible Sticky Header */}
        <div
          ref={tableContainerRef}
          className="overflow-x-auto overflow-y-auto max-h-[480px] sm:max-h-[500px] relative w-full min-w-0 border-b border-slate-200"
        >
          <table className="w-full text-left text-xs border-separate border-spacing-0 font-sans min-w-[1750px]">
            <thead className="sticky top-0 z-30 bg-slate-100 shadow-xs">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-700 select-none">
                <th className="sticky top-0 z-30 py-3 px-2 text-center w-12 border-b-2 border-r border-slate-300 bg-slate-100 text-slate-500 font-mono shadow-xs">
                  #
                </th>
                <th
                  onClick={() => toggleSort('id')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[160px]"
                >
                  <div className="flex items-center gap-1">
                    Case ID / Ticket No.
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('customer')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[180px]"
                >
                  <div className="flex items-center gap-1">
                    Customer Name
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('assignDate')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap font-mono bg-slate-100 shadow-xs min-w-[130px]"
                >
                  <div className="flex items-center gap-1">
                    Assign Date
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('complaintDate')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap font-mono bg-slate-100 shadow-xs min-w-[130px]"
                >
                  <div className="flex items-center gap-1">
                    Complaint Date
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('task')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[180px]"
                >
                  <div className="flex items-center gap-1">
                    Assigned Task
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('warranty')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[150px]"
                >
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                    Warranty
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('completedTask')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-blue-100 text-blue-950 shadow-xs min-w-[290px]"
                >
                  <div className="flex items-center gap-1">
                    <Wrench className="h-3.5 w-3.5 text-blue-600" />
                    Technician Action / Done
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('tech')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[140px]"
                >
                  <div className="flex items-center gap-1">
                    Field Technician
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('closedByTech')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-emerald-100 text-emerald-950 shadow-xs min-w-[190px]"
                  title="Which technician's app closed this task (Live editable enum options)"
                >
                  <div className="flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Closed In Tech App
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('charge')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[140px]"
                >
                  <div className="flex items-center gap-1">
                    Charge Amount
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('status')}
                  className="sticky top-0 z-30 py-3 px-3 cursor-pointer hover:text-slate-900 border-b-2 border-r border-slate-300 whitespace-nowrap bg-slate-100 shadow-xs min-w-[130px]"
                >
                  <div className="flex items-center gap-1">
                    Status
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  </div>
                </th>
                <th className="sticky top-0 z-30 py-3 px-3 text-right bg-slate-100 border-b-2 border-slate-300 shadow-xs min-w-[130px]">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileSpreadsheet className="h-9 w-9 text-slate-400 stroke-[1.5]" />
                      <p className="text-sm font-medium text-slate-600">No cases match the selected filter criteria</p>
                      <button
                        onClick={onOpenNewCase}
                        className="mt-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        + Assign a new service case
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCases.map((c, index) => {
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectCase(c)}
                      className={`group hover:bg-blue-50/50 cursor-pointer transition-colors ${
                        c.status === 'Red Zone'
                          ? 'bg-rose-50/50'
                          : c.status === 'Closed'
                          ? 'opacity-90'
                          : index % 2 === 1
                          ? 'bg-slate-50/40'
                          : ''
                      }`}
                    >
                      {/* Row Index */}
                      <td className="py-2.5 px-2 text-center text-slate-400 font-mono text-[10px] border-b border-r border-slate-200">
                        {index + 1}
                      </td>

                      {/* 1. Case ID / Ticket No. */}
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-600 border-b border-r border-slate-200 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{c.id}</span>
                          {c.isSameDayClosure && (
                            <span title="Same-Day Closure">
                              <Sparkles className="h-3 w-3 text-amber-500 shrink-0" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 2. Customer Name */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[160px]">
                        <div className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {c.customerName}
                        </div>
                      </td>

                      {/* 3. Assign Date */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 font-mono text-slate-600 whitespace-nowrap">
                        {formatDate(c.assignDate)}
                      </td>

                      {/* 4. Complaint Date */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 font-mono text-slate-600 whitespace-nowrap">
                        {formatDate(c.complaintDate)}
                      </td>

                      {/* 5. Assigned Task */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[150px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-slate-800">
                            {c.taskType === 'Installation'
                              ? '1. Installation'
                              : c.taskType === 'Order' ||
                                c.taskType === 'Order [What they do ggk replace or sf]' ||
                                c.taskType === 'Order & Replacement'
                              ? '2. Order'
                              : '3. Complain'}
                          </span>
                          {c.orderItem && (
                            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                              {c.orderItem}
                            </span>
                          )}
                          {c.taskType === 'Installation' && (
                            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200">
                              Free Setup
                            </span>
                          )}
                          {c.complaintIssue && (
                            <span className="text-[10px] text-amber-800 font-medium bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 max-w-[140px] truncate" title={c.complaintIssue}>
                              Issue: {c.complaintIssue}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 6. Warranty Status (Live Editable Dropdown in Master Table) */}
                      <td
                        className="py-2 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[140px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          id={`select-warranty-${c.id}`}
                          value={c.warrantyStatus === 'Yes' || c.inWarranty ? 'Yes' : 'No'}
                          onChange={(e) => {
                            const newWarranty = e.target.value;
                            handleUpdateWarranty(c, newWarranty);
                          }}
                          className={`w-full rounded-md border px-2.5 py-1 text-xs font-bold focus:outline-none transition-colors cursor-pointer ${
                            c.warrantyStatus === 'Yes' || c.inWarranty
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-400 focus:border-emerald-500'
                              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 focus:border-blue-500'
                          }`}
                        >
                          <option value="Yes">✓ In Warranty</option>
                          <option value="No">✕ Out Warranty</option>
                        </select>
                      </td>

                      {/* 7. Technician Action (Actual Task Done - Live Editable Dropdown) */}
                      <td
                        className="py-2 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[270px] bg-blue-50/20"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-1.5">
                          <select
                            value={c.completedTaskType || c.taskType}
                            onChange={(e) => {
                              const val = e.target.value;
                              handleUpdateTechnicianAction(
                                c,
                                val,
                                c.completedOrderItem || c.orderItem || 'GKK'
                              );
                            }}
                            className={`rounded-md border px-2 py-1 text-xs font-semibold focus:outline-none transition-colors cursor-pointer ${
                              c.completedTaskType && c.completedTaskType !== c.taskType
                                ? 'border-blue-400 bg-blue-50 text-blue-900 ring-1 ring-blue-500/20 font-bold'
                                : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 focus:border-blue-500'
                            }`}
                          >
                            <option value="Installation">1. Installation (Free)</option>
                            <option value="Order">2. Order (GKK / SF)</option>
                            <option value="Complain">3. Complain (Fixed)</option>
                          </select>

                          {/* If Order: Sub-Item Dropdown ONLY when task is Order */}
                          {(c.completedTaskType || c.taskType) === 'Order' && (
                            <select
                              value={c.completedOrderItem || c.orderItem || 'GKK'}
                              onChange={(e) => {
                                const itemVal = e.target.value;
                                handleUpdateTechnicianAction(c, 'Order', itemVal);
                              }}
                              className="rounded-md border border-blue-400 bg-blue-50 px-2 py-1 text-xs font-bold text-blue-900 focus:border-blue-600 focus:outline-none cursor-pointer"
                            >
                              <option value="GKK">GKK</option>
                              <option value="SF">SF</option>
                            </select>
                          )}

                          {/* For Complain: Quick Same as Assigned Button if not already same */}
                          {c.taskType === 'Complain' && (
                            <button
                              type="button"
                              onClick={() => {
                                handleUpdateTechnicianAction(c, 'Complain');
                              }}
                              className={`rounded-md px-2 py-1 text-[11px] font-semibold border flex items-center gap-0.5 transition-colors cursor-pointer ${
                                (!c.completedTaskType || c.completedTaskType === 'Complain') && !c.technicianActionDetail
                                   ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                   : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                              title="Mark Assigned Task and Technician Action as identical"
                            >
                              <Check className="h-3 w-3" />
                              Same
                            </button>
                          )}

                          {/* Changed on Site / Mismatch Indicator */}
                          {c.completedTaskType && c.completedTaskType !== c.taskType && (
                            <span
                              title="Machine problem / action differed from assigned task"
                              className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800 border border-blue-300"
                            >
                              ⚡ Diff
                            </span>
                          )}

                          {/* Short Action Detail Badge */}
                          {c.technicianActionDetail && (
                            <span
                              title={`Technician Action: ${c.technicianActionDetail}`}
                              className="text-[10px] text-blue-800 font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 truncate max-w-[120px]"
                            >
                              {c.technicianActionDetail}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 8. Field Technician */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[120px]">
                        <div className="flex items-center gap-1.5">
                          <span className="h-5 w-5 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center font-bold text-[10px] text-blue-700">
                            {c.technician[0]}
                          </span>
                          <span className="font-semibold text-slate-800">{c.technician}</span>
                        </div>
                      </td>

                      {/* 9. Task Closed In Tech App (Editable Dropdown / Enum Option) */}
                      <td
                        className="py-2 px-3 border-b border-r border-slate-200 whitespace-nowrap min-w-[170px] bg-emerald-50/20"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-1.5">
                          <select
                            id={`select-closed-tech-${c.id}`}
                            value={c.closedByTechnician || ''}
                            onChange={(e) => {
                              const techVal = e.target.value;
                              handleUpdateClosedByTech(c, techVal);
                            }}
                            className={`w-full rounded-md border px-2 py-1 text-xs font-semibold focus:outline-none transition-colors cursor-pointer ${
                              c.closedByTechnician
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-500/20'
                                : 'border-slate-300 bg-white text-slate-500 hover:border-slate-400 focus:border-blue-500'
                            }`}
                          >
                            <option value="">-- Not Closed --</option>
                            {ALL_TECHS.map((tech) => (
                              <option key={tech} value={tech}>
                                {tech}
                              </option>
                            ))}
                          </select>
                          {c.closedByTechnician && (
                            <span
                              title={`Closed in ${c.closedByTechnician}'s mobile app`}
                              className="h-5 w-5 shrink-0 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shadow-xs"
                            >
                              {c.closedByTechnician[0]}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 9. Charge Amount */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 font-mono whitespace-nowrap">
                        {c.chargeAmount === 0 ? (
                          <div className="font-bold text-emerald-600 flex items-center gap-1">
                            <span>₹0</span>
                            <span className="text-[10px] font-normal text-emerald-600">(Free)</span>
                          </div>
                        ) : (
                          <div className="font-bold text-slate-900 flex items-center gap-1">
                            <span>₹{c.chargeAmount}</span>
                            <span className="text-[10px] font-normal text-slate-500">
                              {c.inWarranty ? '(Warranty)' : '(Standard)'}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* 8. Status */}
                      <td className="py-2.5 px-3 border-b border-r border-slate-200 whitespace-nowrap">
                        {renderStatusBadge(c.status)}
                      </td>

                      {/* 9. Action (Re-Edit Assigned Task & Audit) */}
                      <td className="py-2.5 px-3 border-b border-slate-200 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {c.status !== 'Closed' && (
                            <button
                              type="button"
                              id={`btn-edit-case-${c.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCase(c);
                                setIsEditModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-slate-200 text-blue-700 px-2 py-1 text-[11px] font-semibold transition-all border border-slate-200"
                              title="Re-Edit Assigned Task & Details"
                            >
                              <Edit3 className="h-3 w-3" />
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            id={`btn-view-case-${c.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCase(c);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-blue-600 hover:text-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition-all border border-slate-200"
                          >
                            Audit
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Flat Corporate Footer Status Summary Bar */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-200 px-3 sm:px-4 py-2 bg-slate-50 text-xs text-slate-600 gap-2">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-slate-900">{filteredCases.length}</strong> of{' '}
              <strong className="text-slate-900">{cases.length}</strong> records
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Red Zone Alerts:{' '}
              <strong className="text-rose-600 font-mono font-bold">
                {cases.filter((c) => c.status === 'Red Zone').length}
              </strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Closed Today:{' '}
              <strong className="text-emerald-600 font-mono font-bold">
                {cases.filter((c) => c.status === 'Closed').length}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenNewCase}
              className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
            >
              + Assign New Case
            </button>
          </div>
        </div>
      </div>

      {/* Re-Edit Assigned Case Modal */}
      {editingCase && (
        <EditAssignedCaseModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingCase(null);
          }}
          caseItem={editingCase}
          pricing={pricing}
          onSave={(updatedCase) => {
            if (onUpdateCase) {
              onUpdateCase(updatedCase);
            }
            setIsEditModalOpen(false);
            setEditingCase(null);
          }}
        />
      )}
    </div>
  );
};
