import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Wrench,
  FileSpreadsheet,
  AlertCircle,
  Hash,
  CheckCircle2,
  Package,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { ALL_TECHS } from '../types';
import {
  getTodayDateString,
  deriveChargeType,
  calculateDefaultCharge,
  isSFItem,
} from '../utils/caseRules';

export const ORDER_ITEM_OPTIONS = [
  { id: 'SF', label: 'SF', desc: 'Sediment Filter (In-Warranty: ₹125 | Out: ₹400)', inWarranty: 125, outWarranty: 400 },
  { id: 'GKK', label: 'GKK', desc: 'Germ Kill Kit (In-Warranty: ₹400 | Out: ₹400)', inWarranty: 400, outWarranty: 400 },
];

export const TASK_OPTIONS = [
  {
    id: 'Installation',
    label: '1. Installation',
    subLabel: 'Newly Purchased Appliance (Free Setup — ₹0 No Charge)',
    chargeText: '₹0 (Free)',
    defaultCharge: 0,
  },
  {
    id: 'Order',
    label: '2. Order [SF / GKK]',
    subLabel: 'Service / Replacement (In-Warranty: SF ₹125, GKK ₹400 | Out-of-Warranty: ₹400)',
    chargeText: 'In: SF ₹125, GKK ₹400 | Out: ₹400',
  },
  {
    id: 'Complain',
    label: '3. Complain',
    subLabel: 'Fault diagnosis & customer assist / repair (Fixed ₹400)',
    chargeText: '₹400 (Fixed)',
    defaultCharge: 400,
  },
];

export const NewCaseModal = ({
  isOpen,
  onClose,
  existingCases = [],
  pricing,
  onAddCase,
}) => {
  const today = getTodayDateString();

  // Admin manual inputs
  const [caseId, setCaseId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [technician, setTechnician] = useState('Patil');
  const [taskType, setTaskType] = useState('Order');
  const [orderItem, setOrderItem] = useState('SF');
  const [complaintIssue, setComplaintIssue] = useState('Water leakage');
  const [complaintDate, setComplaintDate] = useState(today);
  const [assignDate, setAssignDate] = useState(today);
  const [warrantyStatus, setWarrantyStatus] = useState('Yes');
  const [deviceBillRef, setDeviceBillRef] = useState('');
  const [validationError, setValidationError] = useState(null);

  // Quick complaint issue tags
  const COMPLAINT_SUGGESTIONS = [
    'Water leakage',
    'Low water flow',
    'TDS High / Bad taste',
    'Beep alarm / Error light',
    'Machine not starting / No power',
    'Motor sound / Vibration',
    'General servicing',
  ];

  // Reset/initialize when opened
  useEffect(() => {
    if (isOpen) {
      setCaseId('');
      setCustomerName('');
      setTechnician('Patil');
      setTaskType('Order');
      setOrderItem('SF');
      setComplaintIssue('Water leakage');
      setComplaintDate(today);
      setAssignDate(today);
      setWarrantyStatus('Yes');
      setDeviceBillRef('');
      setValidationError(null);
    }
  }, [isOpen, pricing, today]);

  // When taskType changes
  const handleTaskTypeChange = (newTask) => {
    setTaskType(newTask);
    if (newTask === 'Installation') {
      setWarrantyStatus('Yes');
    }
  };

  if (!isOpen) return null;

  const currentCharge = calculateDefaultCharge(taskType, orderItem, warrantyStatus, pricing);
  const derivedChargeType = deriveChargeType(taskType);

  // Check if caseId already exists
  const isDuplicateId = existingCases.some(
    (c) => c.id.trim().toLowerCase() === caseId.trim().toLowerCase() && caseId.trim() !== ''
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError(null);

    const cleanId = caseId.trim();
    if (!cleanId) {
      setValidationError('Case ID is required. Please enter a valid Case ID / Ticket Number.');
      return;
    }

    if (isDuplicateId) {
      setValidationError(`Case ID "${cleanId}" already exists. Please provide a unique Case ID.`);
      return;
    }

    if (!customerName.trim()) {
      setValidationError('Customer Name is required.');
      return;
    }

    const isOrder = taskType === 'Order' || taskType === 'Order [What they do ggk replace or sf]';
    const isComplain = taskType === 'Complain' || taskType === 'Not-Working / Customer Assist';
    const finalCharge = calculateDefaultCharge(taskType, orderItem, warrantyStatus, pricing);

    const newCase = {
      id: cleanId,
      customerName: customerName.trim(),
      customerPhone: '—',
      customerAddress: 'Katargam, Surat',
      applianceType: 'Appliance Service',
      technician,
      taskType,
      orderItem: isOrder ? orderItem : undefined,
      complaintIssue: isComplain ? (complaintIssue.trim() || undefined) : undefined,
      complaintDate: complaintDate || today,
      assignDate: assignDate || today,
      chargeType: derivedChargeType,
      chargeAmount: finalCharge,
      warrantyStatus,
      deviceBillReference: deviceBillRef.trim() || undefined,
      status: 'Assigned',
      history: [
        {
          id: `h-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'Case Created & Dispatched by Admin',
          performedBy: 'Admin',
          note: `Dispatched to ${technician} for task: ${taskType}${
            isOrder ? ` [${orderItem}]` : isComplain && complaintIssue ? ` (Issue: ${complaintIssue})` : ''
          } (Warranty: ${warrantyStatus}, Policy Charge: ₹${finalCharge}).`,
        },
      ],
    };

    onAddCase(newCase);
    onClose();
  };

  const isOrderTask = taskType === 'Order' || taskType === 'Order [What they do ggk replace or sf]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="my-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden text-xs max-h-[92vh] flex flex-col">
        {/* Top Header Bar */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold uppercase tracking-wide text-slate-900 text-sm">
                  Assign New Case
                </span>
                <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 border border-blue-200">
                  Direct Dispatch
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                SHUBH SALES & SERVICES • Fast Case Entry
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div className="shrink-0 flex items-center gap-2 border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Form Styled as Clean Flat Grid */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-4 space-y-4">
          {/* Section 1: Case ID & Customer Name */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-blue-600" />
                1. Case Identification & Customer
              </span>
              <span className="text-[10px] font-mono text-slate-500 lowercase">
                * Manual input by admin
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Case ID Input (Admin input) */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Case ID / Ticket No. <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-case-id-manual"
                  required
                  placeholder="e.g. 5156429, 5156421..."
                  value={caseId}
                  onChange={(e) => {
                    setCaseId(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  autoFocus
                  className={`w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder-slate-400 focus:outline-none ${
                    isDuplicateId
                      ? 'border-rose-500 focus:border-rose-600'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
                {isDuplicateId ? (
                  <p className="text-[10px] text-rose-600 mt-1 font-medium">
                    ⚠️ This Case ID already exists in records!
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-500 mt-1">
                    Enter CRM / Ticket reference number
                  </p>
                )}
              </div>

              {/* Customer Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-customer-name"
                  required
                  placeholder="e.g. Pravinbhai Patel"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-500 mt-1">Primary customer or store name</p>
              </div>

              {/* Assign Date */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Assign Date
                </label>
                <input
                  type="date"
                  value={assignDate}
                  onChange={(e) => setAssignDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Complaint Date */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Complaint Date
                </label>
                <input
                  type="date"
                  max={today}
                  value={complaintDate}
                  onChange={(e) => setComplaintDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Warranty Status Selector */}
            <div className="pt-2 border-t border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                Warranty Status:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWarrantyStatus('Yes')}
                  className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                    warrantyStatus === 'Yes'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <div>
                      <div className="font-bold text-xs text-slate-900">In Warranty (Yes)</div>
                      <div className="text-[10px] text-slate-500">SF-350: ₹125 | GKK: ₹400</div>
                    </div>
                  </div>
                  {warrantyStatus === 'Yes' && <span className="text-xs font-bold text-emerald-600">✓</span>}
                </button>

                <button
                  type="button"
                  onClick={() => setWarrantyStatus('No')}
                  className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                    warrantyStatus === 'No'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    <div>
                      <div className="font-bold text-xs text-slate-900">Out of Warranty (No)</div>
                      <div className="text-[10px] text-slate-500">Standard: ₹400 Fixed</div>
                    </div>
                  </div>
                  {warrantyStatus === 'No' && <span className="text-xs font-bold text-amber-600">✓</span>}
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Task Selection */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5 text-blue-600" />
                2. Select Task & Pricing
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Charge Type: <strong className="text-blue-700">{derivedChargeType}</strong>
              </span>
            </div>

            {/* 3 Task Options as Selectable Radio Cards */}
            <div className="grid grid-cols-1 gap-2">
              {TASK_OPTIONS.map((opt) => {
                const isSelected = taskType === opt.id || (opt.id === 'Order' && taskType === 'Order [What they do ggk replace or sf]');
                
                let dynamicBadge = opt.chargeText;
                if (opt.id === 'Order') {
                  dynamicBadge = isSFItem(orderItem) && warrantyStatus === 'Yes' ? '₹125 (In Warranty)' : '₹400 (Fixed)';
                }

                return (
                  <div
                    key={opt.id}
                    onClick={() => handleTaskTypeChange(opt.id)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/60 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-blue-600 bg-blue-600'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                        <div>
                          <div className={`font-semibold text-xs ${isSelected ? 'text-blue-900 font-bold' : 'text-slate-800'}`}>
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {opt.subLabel}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          opt.id === 'Installation'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : isSFItem(orderItem) && warrantyStatus === 'Yes' && isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}>
                          {isSelected && opt.id === 'Order' ? `₹${currentCharge}` : dynamicBadge}
                        </span>
                      </div>
                    </div>

                    {/* If Order is selected: show SF / GKK choice chips */}
                    {isSelected && (opt.id === 'Order' || opt.id === 'Order [What they do ggk replace or sf]') && (
                      <div className="mt-2.5 pt-2.5 border-t border-blue-200" onClick={(e) => e.stopPropagation()}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-900 mb-1.5 flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            Choose Order Item (SF / GKK):
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {warrantyStatus === 'Yes' ? 'In Warranty (SF: ₹125 | GKK: ₹400)' : 'Out of Warranty (₹400 Fixed)'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {ORDER_ITEM_OPTIONS.map((item) => {
                            const isItemActive = orderItem === item.id;
                            const itemCharge = warrantyStatus === 'Yes' ? item.inWarranty : item.outWarranty;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setOrderItem(item.id)}
                                className={`px-3 py-2.5 rounded-lg text-xs font-bold text-center border transition-all cursor-pointer ${
                                  isItemActive
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                                }`}
                              >
                                <div>{item.label}</div>
                                <span className={`block text-[11px] font-mono mt-0.5 ${isItemActive ? 'text-blue-100 font-bold' : 'text-blue-700'}`}>
                                  ₹{itemCharge} Service Charge
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* If Complain is selected: show Complaint Issue / Comment input & chips */}
                    {isSelected && opt.id === 'Complain' && (
                      <div className="mt-2.5 pt-2.5 border-t border-blue-200 space-y-2" onClick={(e) => e.stopPropagation()}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1">
                          <Wrench className="h-3 w-3" />
                          Complaint Problem / Issue Detail (Short Comment):
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. Water leakage, Low flow, TDS high, Beep sound..."
                          value={complaintIssue}
                          onChange={(e) => setComplaintIssue(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {COMPLAINT_SUGGESTIONS.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setComplaintIssue(tag)}
                              className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors border cursor-pointer ${
                                complaintIssue === tag
                                  ? 'bg-blue-50 text-blue-700 border-blue-300 font-bold'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                              }`}
                            >
                              + {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* If Installation is selected */}
            {taskType === 'Installation' && (
              <div className="mt-2 pt-2 border-t border-slate-200 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Newly Purchased Appliance — No Charge (₹0)
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold">
                    Free Installation
                  </span>
                </div>
                <p className="text-[10px] text-emerald-700 mt-1">
                  For newly purchased products, installation visit charge is ₹0.
                </p>
              </div>
            )}
          </div>

          {/* Section 3: Technician Assignment */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-blue-600" />
                3. Dispatch Field Technician
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Policy Charge: <strong className={taskType === 'Installation' ? 'text-emerald-700' : 'text-blue-700'}>
                  ₹{currentCharge}
                </strong>
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Assign Field Technician <span className="text-rose-500">*</span>
              </label>
              <select
                id="select-assign-technician"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                {ALL_TECHS.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <div className="text-[11px] text-slate-500 font-mono">
              Assigning Case ID: <strong className="text-blue-700">#{caseId || '(Enter ID)'}</strong> → <span className="text-slate-800 font-semibold">{technician}</span>
              {isOrderTask && <span className="ml-1 text-blue-700">[{orderItem}]</span>}
              <span className="ml-1 font-semibold text-slate-600">
                (Charge: ₹{currentCharge})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-create-case"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Assign Case Now
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
