import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  Wrench,
  Package,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  getTodayDateString,
  deriveChargeType,
  formatDate,
  calculateDefaultCharge,
  isSFItem,
} from '../utils/caseRules';
import { ORDER_ITEM_OPTIONS, TASK_OPTIONS } from './NewCaseModal';

const TECHNICIANS = ['Patil', 'Anwar', 'Jignesh', 'Bhavesh'];

const COMPLAINT_SUGGESTIONS = [
  'Water leakage',
  'Low water flow',
  'TDS High / Bad taste',
  'Beep alarm / Error light',
  'Machine not starting / No power',
  'Motor sound / Vibration',
  'General servicing',
];

export const EditAssignedCaseModal = ({
  isOpen,
  onClose,
  caseItem,
  pricing,
  onSave,
  onUpdateCase,
}) => {
  const today = getTodayDateString();

  const [customerName, setCustomerName] = useState('');
  const [technician, setTechnician] = useState('Patil');
  const [taskType, setTaskType] = useState('Order');
  const [orderItem, setOrderItem] = useState('SF');
  const [complaintIssue, setComplaintIssue] = useState('');
  const [complaintDate, setComplaintDate] = useState(today);
  const [assignDate, setAssignDate] = useState(today);
  const [warrantyStatus, setWarrantyStatus] = useState('Yes');
  const [closedByTechnician, setClosedByTechnician] = useState('');
  const [portalUpdated, setPortalUpdated] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (caseItem && isOpen) {
      setCustomerName(caseItem.customerName || '');
      setTechnician(caseItem.technician || 'Patil');
      setClosedByTechnician(caseItem.closedByTechnician || '');
      setTaskType(caseItem.taskType || 'Order');
      setOrderItem(caseItem.orderItem || 'SF');
      setComplaintIssue(caseItem.complaintIssue || '');
      setComplaintDate(caseItem.complaintDate || today);
      setAssignDate(caseItem.assignDate || today);
      setWarrantyStatus(caseItem.warrantyStatus || 'Yes');
      setPortalUpdated(caseItem.portalUpdateConfirmed || false);
      setErrorMessage(null);
    }
  }, [caseItem, isOpen, today]);

  if (!isOpen || !caseItem) return null;

  const currentCharge = calculateDefaultCharge(taskType, orderItem, warrantyStatus, pricing);

  const handleTaskTypeChange = (newTask) => {
    setTaskType(newTask);
    if (newTask === 'Installation') {
      setWarrantyStatus('Yes');
    }
  };

  const handleSetAssignDateToToday = () => {
    setAssignDate(today);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMessage('Customer Name cannot be empty.');
      return;
    }

    const isOrder = taskType === 'Order' || taskType === 'Order [What they do ggk replace or sf]';
    const isComplain = taskType === 'Complain' || taskType === 'Not-Working / Customer Assist';
    const finalCharge = calculateDefaultCharge(taskType, orderItem, warrantyStatus, pricing);
    const derivedCharge = deriveChargeType(taskType);

    const nowIso = new Date().toISOString();
    const updated = {
      ...caseItem,
      customerName: customerName.trim(),
      technician,
      closedByTechnician: closedByTechnician ? closedByTechnician : undefined,
      taskType,
      orderItem: isOrder ? orderItem : undefined,
      complaintIssue: isComplain ? (complaintIssue.trim() || undefined) : undefined,
      complaintDate,
      assignDate,
      chargeType: derivedCharge,
      chargeAmount: finalCharge,
      warrantyStatus,
      portalUpdateConfirmed: portalUpdated,
      history: [
        ...(caseItem.history || []),
        {
          id: `h-${Date.now()}`,
          timestamp: nowIso,
          action: 'Assigned Task Re-Edited by Admin',
          performedBy: 'Admin',
          note: `Case details updated: Task="${taskType}${isOrder ? ` [${orderItem}]` : ''}", Tech="${technician}"${
            closedByTechnician ? `, ClosedInApp="${closedByTechnician}"` : ''
          }, AssignDate="${assignDate}", Warranty="${warrantyStatus}", Policy Charge=₹${finalCharge}`,
        },
      ],
    };

    if (onSave) {
      onSave(updated);
    } else if (onUpdateCase) {
      onUpdateCase(updated);
    }
    onClose();
  };

  const isOrderTask = taskType === 'Order' || taskType === 'Order [What they do ggk replace or sf]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="my-auto w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden text-xs max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <Edit3 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">
                  Edit Assigned Case & Task
                </span>
                <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 border border-blue-200">
                  #{caseItem.id}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Modify assigned task, SF-350 / GKK items, complaint notes, or dates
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

        {errorMessage && (
          <div className="shrink-0 flex items-center gap-2 border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-4 space-y-3.5">
          {/* Row 1: Customer Name */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Customer Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Row 2: Assign Date & Complaint Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-slate-700">
                  Assign Date
                </label>
                {assignDate !== today && (
                  <button
                    type="button"
                    onClick={handleSetAssignDateToToday}
                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    Set to Live Date ({formatDate(today)})
                  </button>
                )}
              </div>
              <input
                type="date"
                value={assignDate}
                onChange={(e) => setAssignDate(e.target.value)}
                className={`w-full rounded-lg border px-3 py-1.5 font-mono text-xs text-slate-900 focus:outline-none ${
                  assignDate === today
                    ? 'border-emerald-400 bg-emerald-50/50 text-emerald-800'
                    : 'border-amber-400 bg-amber-50/50 text-amber-900'
                }`}
              />
              {assignDate !== today && (
                <p className="text-[10px] text-amber-700 mt-1">
                  ⚡ Not matching today's live date! Click above to sync.
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Complaint Date
              </label>
              <input
                type="date"
                max={today}
                value={complaintDate}
                onChange={(e) => setComplaintDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Warranty Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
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
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-bold text-slate-900">In Warranty (SF: ₹125 | GKK: ₹400)</span>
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
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span className="font-bold text-slate-900">Out of Warranty (₹400 Fixed)</span>
                </div>
                {warrantyStatus === 'No' && <span className="text-xs font-bold text-amber-600">✓</span>}
              </button>
            </div>
          </div>

          {/* Row 3: Assigned Task Selection */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5 text-blue-600" />
                Assigned Task Selection
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Policy Charge: <strong className="text-blue-700">₹{currentCharge}</strong>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {TASK_OPTIONS.map((opt) => {
                const isSelected = taskType === opt.id || (opt.id === 'Order' && taskType === 'Order [What they do ggk replace or sf]');
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleTaskTypeChange(opt.id)}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 text-blue-900 shadow-xs font-bold'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {opt.id === 'Order' && isSelected ? `₹${currentCharge}` : opt.chargeText}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* If Order: SF / GKK Selector */}
            {isOrderTask && (
              <div className="pt-2 border-t border-blue-200 space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  Assigned Order Item (SF / GKK):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ORDER_ITEM_OPTIONS.map((item) => {
                    const itemCharge = warrantyStatus === 'Yes' ? item.inWarranty : item.outWarranty;
                    const isItemActive = orderItem === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setOrderItem(item.id)}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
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

            {/* If Complain: Complaint Issue Input & Chips */}
            {(taskType === 'Complain' || taskType === 'Not-Working / Customer Assist') && (
              <div className="pt-2 border-t border-blue-200 space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1">
                  <Wrench className="h-3 w-3" />
                  Complaint Issue / Problem:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Water leakage, TDS high, Low flow..."
                  value={complaintIssue}
                  onChange={(e) => setComplaintIssue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1">
                  {COMPLAINT_SUGGESTIONS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setComplaintIssue(tag)}
                      className={`px-2 py-0.5 rounded text-[10px] transition-colors border cursor-pointer ${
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

          {/* Row 4: Assigned Technician & Closed In Tech App */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Assigned Field Technician
              </label>
              <select
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                {TECHNICIANS.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-emerald-900 mb-1">
                Task Closed In Tech App (Enum)
              </label>
              <select
                value={closedByTechnician}
                onChange={(e) => setClosedByTechnician(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs font-semibold focus:outline-none ${
                  closedByTechnician
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900 font-bold'
                    : 'border-slate-300 bg-white text-slate-600 focus:border-blue-500'
                }`}
              >
                <option value="">-- None / In Progress --</option>
                {TECHNICIANS.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: Pureit / AO Smith Portal Confirmation Checkbox */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={portalUpdated}
                onChange={(e) => setPortalUpdated(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs text-slate-800 font-medium">
                Pureit / AO Smith Portal Updated Confirmed
              </span>
            </label>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
              portalUpdated
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}>
              {portalUpdated ? 'PORTAL SYNCED' : 'NOT SYNCED'}
            </span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
