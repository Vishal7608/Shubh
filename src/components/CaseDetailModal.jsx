import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Phone,
  Wrench,
  Printer,
  History,
  Check,
  RotateCcw,
  Package,
  ShieldCheck,
  UserCheck,
  Save,
  Sparkles,
  ExternalLink,
  BookOpen,
  ArrowRight,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  formatDate,
  getTodayDateString,
  evaluateVerificationRules,
  validateCaseClosure,
  checkRequiresPortalUpdate,
  getExpectedCharge,
  getChargeBreakdown,
  isSFItem,
  isGKKItem,
  checkAppointmentDateSync,
  getAOSmithComplaintToOrderGuide,
} from '../utils/caseRules';
import { ORDER_ITEMS, ALL_TECHS } from '../types';

export const CaseDetailModal = ({
  isOpen,
  onClose,
  caseItem,
  pricing,
  currentUserRole,
  onUpdateCase,
  onReassignCase,
}) => {
  if (!isOpen || !caseItem) return null;

  const isClosed = caseItem.status === 'Closed';
  const today = getTodayDateString();

  // Local state for technician / admin inputs
  const [completedTaskType, setCompletedTaskType] = useState(
    caseItem.completedTaskType || caseItem.taskType
  );
  const [completedOrderItem, setCompletedOrderItem] = useState(
    caseItem.completedOrderItem || caseItem.orderItem || 'SF-350'
  );
  const [technicianActionDetail, setTechnicianActionDetail] = useState(
    caseItem.technicianActionDetail || ''
  );
  const [portalUpdateConfirmed, setPortalUpdateConfirmed] = useState(
    caseItem.portalUpdateConfirmed || false
  );

  const defaultExpected = getExpectedCharge(caseItem, pricing);

  const [serviceBillAmount, setServiceBillAmount] = useState(
    caseItem.serviceBillAmount !== undefined
      ? caseItem.serviceBillAmount
      : caseItem.chargeAmount !== undefined
      ? caseItem.chargeAmount
      : defaultExpected
  );
  const [remark, setRemark] = useState(caseItem.remark || '');
  const [closedByTechnician, setClosedByTechnician] = useState(
    caseItem.closedByTechnician || caseItem.technician || 'Patil'
  );
  const [activeView, setActiveView] = useState('main'); // 'main' | 'audit' | 'print' | 'guide'
  const [saveToast, setSaveToast] = useState(null);
  const [showConvertGuide, setShowConvertGuide] = useState(false);
  const [selectedGkkForConvert, setSelectedGkkForConvert] = useState('GKK');

  // Compute live verification checks
  const isOrder =
    completedTaskType === 'Order' ||
    completedTaskType === 'Order [What they do ggk replace or sf]' ||
    completedTaskType === 'Order & Replacement';

  const isDeviated =
    completedTaskType !== caseItem.taskType ||
    (isOrder && completedOrderItem !== caseItem.orderItem);

  const tempCaseForValidation = {
    ...caseItem,
    completedTaskType,
    completedOrderItem: isOrder ? completedOrderItem : undefined,
    technicianActionDetail: technicianActionDetail.trim() ? technicianActionDetail : undefined,
    portalUpdateConfirmed,
    visitOutcome: isDeviated ? 'Not completed as assigned' : 'Completed exactly as assigned',
    serviceBillAmount: serviceBillAmount === '' ? undefined : Number(serviceBillAmount),
    remark,
    completionDate: caseItem.completionDate || today,
    status: isClosed ? 'Closed' : isDeviated ? 'Red Zone' : 'Verification',
  };

  const { canClose } = validateCaseClosure(tempCaseForValidation, pricing);
  const portalCheck = checkRequiresPortalUpdate(tempCaseForValidation);
  const dateSyncCheck = checkAppointmentDateSync(caseItem, today);
  const chargeBreakdown = getChargeBreakdown(
    completedTaskType,
    completedOrderItem,
    caseItem.warrantyStatus,
    pricing
  );

  const expectedAmount = chargeBreakdown.totalAmount;
  const isAmountMatching = Number(serviceBillAmount) === expectedAmount;
  const isInWarranty = caseItem.warrantyStatus === 'Yes' || caseItem.warrantyStatus === true;

  const showToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Auto-Update Assign Date & Completion Date to Live Date (Today)
  const handleSyncDateToToday = () => {
    if (isClosed) return;
    const nowIso = new Date().toISOString();
    const updated = {
      ...caseItem,
      assignDate: today,
      completionDate: today,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Appointment & Assign Date Synced to Today',
          performedBy: currentUserRole === 'admin' ? 'Admin' : `Technician ${caseItem.technician}`,
          note: `Assign date and closing appointment set to live date (${today}).`,
        },
      ],
    };
    onUpdateCase(updated);
    showToast('Appointment Date synced to Today!');
  };

  // 1-Click Convert from Complain to GKK Order (AO Smith Workflow)
  const handleConvertToGKKOrder = () => {
    if (isClosed) return;
    const nowIso = new Date().toISOString();
    const gkkItem = selectedGkkForConvert || 'GKK';
    const nextBreakdown = getChargeBreakdown('Order', gkkItem, caseItem.warrantyStatus, pricing);
    const newCharge = nextBreakdown.totalAmount;

    setCompletedTaskType('Order');
    setCompletedOrderItem(gkkItem);
    setServiceBillAmount(newCharge);

    const updated = {
      ...caseItem,
      taskType: 'Order',
      orderItem: gkkItem,
      chargeType: 'Delivery charge',
      chargeAmount: newCharge,
      completedTaskType: 'Order',
      completedOrderItem: gkkItem,
      serviceBillAmount: newCharge,
      status: 'Assigned',
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Converted from Complain to GKK Order (AO Smith Workflow)',
          performedBy: currentUserRole === 'admin' ? 'Admin' : `Tech ${caseItem.technician}`,
          note: `Customer required ${gkkItem} replacement. Case converted to Order and re-assigned to ${caseItem.technician}. Billing updated to ₹${newCharge} (${nextBreakdown.breakdownText}).`,
        },
      ],
    };

    onUpdateCase(updated);
    setShowConvertGuide(false);
    showToast(`Converted to ${gkkItem} Order & Reassigned!`);
  };

  // Quick Action: Reset to Assigned Task
  const handleQuickResetToAssigned = () => {
    if (isClosed) return;
    setCompletedTaskType(caseItem.taskType);
    if (caseItem.orderItem) setCompletedOrderItem(caseItem.orderItem);
    const assignedExpected = getExpectedCharge(caseItem, pricing);
    setServiceBillAmount(
      caseItem.chargeAmount !== undefined ? caseItem.chargeAmount : assignedExpected
    );
    setTechnicianActionDetail('');
    showToast('Reset to assigned task parameters!');
  };

  // Save Progress
  const handleSaveProgress = () => {
    if (isClosed) return;
    const performer = currentUserRole === 'admin' ? 'Admin' : `Tech ${caseItem.technician}`;
    const newStatus = isDeviated ? 'Red Zone' : 'Verification';

    const updated = {
      ...caseItem,
      completedTaskType,
      completedOrderItem: isOrder ? completedOrderItem : undefined,
      technicianActionDetail: technicianActionDetail.trim() ? technicianActionDetail : undefined,
      portalUpdateConfirmed,
      closedByTechnician: closedByTechnician || caseItem.technician,
      serviceBillAmount: serviceBillAmount === '' ? undefined : Number(serviceBillAmount),
      remark,
      visitOutcome: isDeviated ? 'Not completed as assigned' : 'Completed exactly as assigned',
      status: newStatus,
      completionDate: caseItem.completionDate || today,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'Progress Saved',
          performedBy: performer,
          note: `Action: ${completedTaskType}${isOrder ? ` [${completedOrderItem}]` : ''}. Amount: ₹${serviceBillAmount}. Closed In App: ${closedByTechnician || caseItem.technician}`,
        },
      ],
    };

    onUpdateCase(updated);
    showToast('Progress saved successfully!');
  };

  // Final Close Case
  const handleVerifyAndClose = () => {
    if (!canClose) return;
    const closer = currentUserRole === 'admin' ? 'Admin' : `Tech ${caseItem.technician}`;
    const nowIso = new Date().toISOString();

    const updated = {
      ...caseItem,
      completedTaskType,
      completedOrderItem: isOrder ? completedOrderItem : undefined,
      technicianActionDetail: technicianActionDetail.trim() ? technicianActionDetail : undefined,
      portalUpdateConfirmed: true,
      closedByTechnician: closedByTechnician || caseItem.technician,
      serviceBillAmount: serviceBillAmount === '' ? undefined : Number(serviceBillAmount),
      remark,
      status: 'Closed',
      closedBy: closer,
      closedAt: nowIso,
      completionDate: caseItem.completionDate || today,
      history: [
        ...caseItem.history,
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Case Verified & Closed',
          performedBy: closer,
          note: `Case verified and closed. Final collected bill: ₹${serviceBillAmount}. Closed In App: ${closedByTechnician || caseItem.technician}`,
        },
      ],
    };

    onUpdateCase(updated);
    showToast('Case verified & successfully closed!');
  };

  const isAssignedComplain =
    caseItem.taskType === 'Complain' || caseItem.taskType === 'Not-Working / Customer Assist';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-4 backdrop-blur-xs font-sans overflow-y-auto">
      <div className="my-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* TOP BAR */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 px-4 py-2.5 bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-black text-blue-600">
              #{caseItem.id}
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-bold text-xs text-slate-700">
              Tech: <span className="text-blue-700 font-extrabold">{caseItem.technician}</span>
            </span>

            {/* Status Pill */}
            {isClosed ? (
              <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                <Lock className="h-2.5 w-2.5 text-emerald-600" /> Closed
              </span>
            ) : isDeviated || caseItem.status === 'Red Zone' ? (
              <span className="flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800 border border-rose-200 animate-pulse">
                <AlertTriangle className="h-2.5 w-2.5 text-rose-600" /> Red Zone Alert
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                {caseItem.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* View Switchers */}
            <div className="flex rounded-lg bg-slate-200/80 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setActiveView('main')}
                className={`px-2.5 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  activeView === 'main'
                    ? 'bg-white text-blue-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Case Detail
              </button>
              <button
                type="button"
                onClick={() => setActiveView('audit')}
                className={`px-2.5 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  activeView === 'audit'
                    ? 'bg-white text-blue-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Audit Log ({caseItem.history?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveView('print')}
                className={`px-2.5 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  activeView === 'print'
                    ? 'bg-white text-blue-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Receipt
              </button>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* TOAST NOTIFICATION */}
        {saveToast && (
          <div className="bg-emerald-50 text-emerald-800 border-b border-emerald-200 px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 animate-fadeIn">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            {saveToast}
          </div>
        )}

        {/* MODAL BODY */}
        <div className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-4 space-y-3.5 bg-white">
          {activeView === 'main' && (
            <>
              {/* 1. DATE MISMATCH POLICY NOTICE BANNER */}
              {!dateSyncCheck.isSynced && !isClosed && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">
                        Date Mismatch Rule: Job Assign Date & Closing Date Must Match!
                      </strong>
                      <p className="text-[11px] text-amber-800">
                        Assign date ({formatDate(caseItem.assignDate)}) is not today ({formatDate(today)}). AO Smith portal me appointment date reschedule karein ya yaha 1-click sync karein.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncDateToToday}
                    className="inline-flex items-center gap-1 shrink-0 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="h-3 w-3" /> Sync Date to Today
                  </button>
                </div>
              )}

              {/* 2. AO SMITH COMPLAINT TO GKK ORDER CONVERSION ASSISTANT */}
              {isAssignedComplain && !isClosed && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs text-blue-950 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-blue-900">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      <span>GKK Replacement Needed on Site? (AO Smith Workflow)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowConvertGuide(!showConvertGuide)}
                      className="text-[11px] font-bold text-blue-700 hover:text-blue-900 underline cursor-pointer"
                    >
                      {showConvertGuide ? 'Hide Portal Guide' : 'View AO Smith Guide & 1-Click Convert'}
                    </button>
                  </div>

                  {showConvertGuide && (
                    <div className="pt-2 border-t border-blue-200 space-y-2.5 animate-fadeIn">
                      <div className="rounded-lg bg-white/90 p-2.5 border border-blue-200 space-y-1.5 text-[11px] text-slate-700">
                        <div className="font-bold text-blue-900 flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                          AO Smith Portal (aosmithpureit.my.site.com) Procedure:
                        </div>
                        <ol className="list-decimal pl-4 space-y-1 text-slate-600">
                          <li>Case #{caseItem.id} ki <strong>Details</strong> me jao.</li>
                          <li>Details ke bagal me <strong>"Related"</strong> (ya Reverted) tab par click karo.</li>
                          <li><strong>"New Order"</strong> generate karo (e.g. GKK1, GKK2, Revito GKK with ESF).</li>
                          <li>Neeche diya gaya <strong>"Convert to GKK Order & Reassign"</strong> button dabayein.</li>
                        </ol>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                        <div className="w-full sm:w-auto flex-1">
                          <select
                            value={selectedGkkForConvert}
                            onChange={(e) => setSelectedGkkForConvert(e.target.value)}
                            className="w-full rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 text-xs font-bold text-blue-900 focus:outline-none"
                          >
                            <option value="GKK">GKK Germ Kill Kit (₹400 Service Charge)</option>
                            <option value="SF">SF Sediment Filter (In: ₹125 | Out: ₹400)</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={handleConvertToGKKOrder}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                          Convert Case to GKK Order Now
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. TOP SUMMARY: 2 SIMPLE BOXES (CUSTOMER & ASSIGNED WORK) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {/* Left: Customer Info */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-0.5">
                      Customer Details
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      {caseItem.customerName}
                    </h3>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between">
                    <a
                      href={`tel:${caseItem.customerPhone}`}
                      className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-800 font-mono font-bold text-xs"
                    >
                      <Phone className="h-3.5 w-3.5 text-blue-600" />
                      {caseItem.customerPhone}
                    </a>
                    <span className="text-[11px] text-slate-500">
                      Warranty:{' '}
                      <strong className={isInWarranty ? 'text-emerald-700 font-bold' : 'text-slate-700'}>
                        {caseItem.warrantyStatus || 'No'}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Right: Assigned Work Box */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                        Assigned Work
                      </span>
                      <span className="font-mono font-bold text-blue-700 text-xs">
                        ₹{caseItem.chargeAmount}
                      </span>
                    </div>

                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-slate-900">
                        {caseItem.taskType}
                      </span>
                      {caseItem.orderItem && (
                        <span className="rounded bg-blue-50 text-blue-700 px-1.5 py-0.2 text-[10px] font-bold border border-blue-200">
                          {caseItem.orderItem}
                        </span>
                      )}
                    </div>

                    {caseItem.complaintIssue && (
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        Issue: {caseItem.complaintIssue}
                      </p>
                    )}
                  </div>

                  {/* Assign Date with 1-Click Sync */}
                  <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      Date:{' '}
                      <strong className={caseItem.assignDate === today ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                        {formatDate(caseItem.assignDate)}
                      </strong>
                    </span>

                    {caseItem.assignDate !== today && !isClosed && (
                      <button
                        type="button"
                        onClick={handleSyncDateToToday}
                        className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 underline cursor-pointer"
                        title="Click to set assign date to today"
                      >
                        <RotateCcw className="h-3 w-3" /> Sync to Today
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 4. TECHNICIAN JOB ACTION & CHARGE SPLIT (SITE PE KYA HUA?) */}
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3 text-xs shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-blue-600" />
                    <span className="font-bold text-sm text-slate-900">
                      Site Pe Kya Kaam Hua? (Visit Outcome)
                    </span>
                  </div>

                  {!isClosed && isDeviated && (
                    <button
                      type="button"
                      onClick={handleQuickResetToAssigned}
                      className="text-[11px] text-slate-500 hover:text-blue-700 font-medium underline cursor-pointer"
                    >
                      Reset to Assigned
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Select Task Completed */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      1. Completed Task:
                    </label>
                    <select
                      disabled={isClosed}
                      value={completedTaskType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompletedTaskType(val);
                        const nextBreak = getChargeBreakdown(val, completedOrderItem, caseItem.warrantyStatus, pricing);
                        setServiceBillAmount(nextBreak.totalAmount);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="Installation">1. Installation (₹0 Free)</option>
                      <option value="Order">2. Order [SF / GKK]</option>
                      <option value="Complain">3. Complain (₹400 Fixed Service)</option>
                    </select>
                  </div>

                  {/* Dynamic Second Field (Order Item OR Complain Detail) */}
                  {isOrder ? (
                    <div>
                      <label className="block text-[11px] font-semibold text-blue-800 mb-1 flex items-center gap-1">
                        <Package className="h-3 w-3" /> 2. Order Item Replaced / Delivered:
                      </label>
                      <select
                        disabled={isClosed}
                        value={completedOrderItem}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCompletedOrderItem(val);
                          const nextBreak = getChargeBreakdown(completedTaskType, val, caseItem.warrantyStatus, pricing);
                          setServiceBillAmount(nextBreak.totalAmount);
                        }}
                        className="w-full rounded-lg border border-blue-300 bg-blue-50/50 px-3 py-2 text-xs font-bold text-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {ORDER_ITEMS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : completedTaskType === 'Complain' ? (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        2. Problem Fixed / Work Done:
                      </label>
                      <input
                        type="text"
                        disabled={isClosed}
                        placeholder="e.g. Fixed leakage, general service done..."
                        value={technicianActionDetail}
                        onChange={(e) => setTechnicianActionDetail(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        2. Service Type:
                      </label>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 font-semibold">
                        Free New Installation (₹0)
                      </div>
                    </div>
                  )}

                  {/* Payment Collected & Pricing Split Formula */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-700">
                        3. Payment Collected (₹):
                      </label>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Policy Target: <strong className="text-blue-700">₹{expectedAmount}</strong>
                      </span>
                    </div>

                    <div className="relative">
                      <span className="absolute left-3 top-2 text-xs text-slate-400 font-mono font-bold">₹</span>
                      <input
                        type="number"
                        disabled={isClosed}
                        value={serviceBillAmount}
                        onChange={(e) => setServiceBillAmount(e.target.value)}
                        className={`w-full rounded-lg border pl-7 pr-3 py-2 text-xs font-bold font-mono focus:outline-none ${
                          isAmountMatching
                            ? 'border-slate-300 bg-white text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'border-amber-400 bg-amber-50 text-amber-900 focus:border-amber-500'
                        }`}
                      />
                    </div>

                    {/* Breakdown Helper Tag */}
                    <div className="text-[10px] text-slate-500 mt-1 font-medium">
                      Breakdown: <span className="text-blue-800 font-semibold">{chargeBreakdown.breakdownText}</span>
                    </div>
                  </div>

                  {/* Remark */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      4. Note / Remark (Optional):
                    </label>
                    <input
                      type="text"
                      disabled={isClosed}
                      placeholder="e.g. Filter replaced, TDS checked at 45..."
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* 5. Task Closed In Tech App Selector */}
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-950 mb-1 flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                      5. Task Closed In Tech App (Enum Option):
                    </label>
                    <select
                      disabled={isClosed}
                      value={closedByTechnician}
                      onChange={(e) => setClosedByTechnician(e.target.value)}
                      className="w-full rounded-lg border border-emerald-300 bg-emerald-50/70 px-3 py-2 text-xs font-bold text-emerald-950 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none cursor-pointer"
                    >
                      {ALL_TECHS.map((tech) => (
                        <option key={tech} value={tech}>
                          App: {tech} {tech === caseItem.technician ? '(Assigned Technician)' : '(Other Tech App)'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 5. VERIFICATION CHECKS (AUDIT RULES) */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    Verification Checks
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                      canClose
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {canClose ? 'Ready to Close' : 'Action Required'}
                  </span>
                </div>

                {/* 3 Status Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Date Check */}
                  <div
                    className={`p-2.5 rounded-lg border ${
                      caseItem.assignDate === today
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>1. Date Check</span>
                      {caseItem.assignDate === today ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[10px] text-amber-700 font-bold">Mismatch</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {caseItem.assignDate === today ? (
                        'Live date verified'
                      ) : (
                        <button
                          type="button"
                          onClick={handleSyncDateToToday}
                          className="text-blue-700 hover:text-blue-900 font-bold underline flex items-center gap-0.5 mt-0.5 cursor-pointer"
                        >
                          <RotateCcw className="h-2.5 w-2.5" /> Sync Date
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Task Match Check */}
                  <div
                    className={`p-2.5 rounded-lg border ${
                      !isDeviated
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>2. Task Match</span>
                      {!isDeviated ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[10px] text-rose-700 font-bold">Deviation</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {!isDeviated ? (
                        'Done as assigned'
                      ) : (
                        <span className="text-rose-700 font-medium">
                          {caseItem.taskType} → {completedTaskType}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Billing Match Check */}
                  <div
                    className={`p-2.5 rounded-lg border ${
                      isAmountMatching
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>3. Billing (₹{expectedAmount})</span>
                      {isAmountMatching ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[10px] text-amber-700 font-bold">Mismatch</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {isAmountMatching ? (
                        `₹${serviceBillAmount} collected`
                      ) : (
                        <span className="text-amber-800 font-medium">
                          Entered: ₹{serviceBillAmount || 0}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pureit / AO Smith Portal Update Notice (Only if deviation occurs) */}
                {portalCheck.requiresUpdate && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-amber-900">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      Pureit / AO Smith Portal Update:
                    </div>
                    <p className="text-[11px] text-amber-800 mb-2">
                      Site par assigned task se alag kaam hua hai. Kripya company portal pe customer ka updated task submit karein.
                    </p>
                    <label className="flex items-center gap-2 cursor-pointer pt-1.5 border-t border-amber-200">
                      <input
                        type="checkbox"
                        disabled={isClosed}
                        checked={portalUpdateConfirmed}
                        onChange={(e) => {
                          setPortalUpdateConfirmed(e.target.checked);
                          const updated = {
                            ...caseItem,
                            portalUpdateConfirmed: e.target.checked,
                          };
                          onUpdateCase(updated);
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-900">
                        ✓ Maine Pureit / AO Smith portal pe update kar diya hai
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </>
          )}

          {/* AUDIT LOG TAB */}
          {activeView === 'audit' && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-blue-600" />
                Case History & Timestamped Audit
              </div>
              <div className="space-y-2 text-xs">
                {caseItem.history?.map((h, i) => (
                  <div key={h.id || i} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-700">{h.action}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(h.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-700">{h.performedBy}</div>
                    {h.note && <div className="text-[11px] text-slate-500">{h.note}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRINT RECEIPT TAB */}
          {activeView === 'print' && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs space-y-3 shadow-xs">
              <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                <div>
                  <h4 className="font-black text-blue-800 text-sm">SHUBH SALES & SERVICES</h4>
                  <p className="text-[10px] text-slate-500">Katargam, Surat • Helpline: +91 98251 44789</p>
                </div>
                <div className="text-right font-mono text-[10px] text-slate-600">
                  <div>#{caseItem.id}</div>
                  <div>{formatDate(caseItem.assignDate)}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Customer</span>
                  <span className="font-bold text-slate-900">{caseItem.customerName}</span>
                  <div className="text-slate-600">{caseItem.customerPhone}</div>
                </div>
                <div>
                  <span className="text-slate-500 block">Tech / Task</span>
                  <span className="font-bold text-slate-900">{caseItem.technician}</span>
                  <div className="text-slate-600">
                    {completedTaskType} {completedOrderItem ? `[${completedOrderItem}]` : ''} (Collected: ₹{serviceBillAmount})
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 bg-blue-600 px-3 py-1 text-xs font-bold text-white rounded-lg hover:bg-blue-700 cursor-pointer shadow-xs"
                >
                  <Printer className="h-3 w-3" /> Print Receipt
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5 bg-slate-50 text-xs">
          <div className="flex items-center gap-2">
            {!isClosed && onReassignCase && currentUserRole === 'admin' && (
              <button
                type="button"
                onClick={() => onReassignCase(caseItem)}
                className="text-[11px] text-slate-600 hover:text-blue-700 font-medium cursor-pointer"
              >
                Reassign Tech
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {!isClosed && (
              <button
                type="button"
                onClick={handleSaveProgress}
                className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-semibold border border-slate-300 transition-colors shadow-xs cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save Progress
              </button>
            )}

            {!isClosed ? (
              <button
                type="button"
                id="btn-close-case-final"
                disabled={!canClose}
                onClick={handleVerifyAndClose}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-all shadow-xs ${
                  canClose
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 cursor-pointer'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-60'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verify & Close Case
              </button>
            ) : (
              <div className="flex items-center gap-1 text-emerald-700 font-bold text-xs">
                <CheckCircle2 className="h-4 w-4" />
                Case Closed & Locked
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
