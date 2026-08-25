import React, { useState, useEffect } from 'react';
import {
  X,
  Sliders,
  DollarSign,
  Building,
  Phone,
  MapPin,
  CheckCircle2,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Sparkles,
  BookOpen,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Save,
  Layers,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  DEFAULT_CUSTOM_PRICING_RULES,
  DEFAULT_PRICING_SETTINGS,
  formatDate,
  getTodayDateString,
} from '../utils/caseRules';

export const AdminSettingsModal = ({
  isOpen,
  onClose,
  pricing,
  onSavePricing,
  customRules = DEFAULT_CUSTOM_PRICING_RULES,
  onSaveCustomRules,
}) => {
  const [activeTab, setActiveTab] = useState('standard'); // 'standard' | 'crud_rules' | 'portal_guide' | 'store_info'
  const [formData, setFormData] = useState({ ...pricing });
  const [rulesList, setRulesList] = useState([...customRules]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New Rule Form State
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [newRule, setNewRule] = useState({
    name: '',
    category: 'Order & Replacement',
    partItem: 'Revito GKK',
    sfCharge: 350,
    replacementCharge: 125,
    applicableWarranty: 'Yes',
    description: '',
  });

  useEffect(() => {
    if (pricing && isOpen) {
      setFormData({ ...pricing });
    }
  }, [pricing, isOpen]);

  useEffect(() => {
    if (customRules && isOpen) {
      setRulesList([...customRules]);
    }
  }, [customRules, isOpen]);

  if (!isOpen) return null;

  const handleSaveStandardPricing = (e) => {
    if (e) e.preventDefault();
    onSavePricing(formData);
    if (onSaveCustomRules) {
      onSaveCustomRules(rulesList);
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 1800);
  };

  // Add or Update Rule
  const handleSaveCustomRule = (e) => {
    e.preventDefault();
    if (!newRule.name.trim()) return;

    const totalCharge = Number(newRule.sfCharge || 0) + Number(newRule.replacementCharge || 0);

    if (editingRuleId) {
      // Update existing
      const updated = rulesList.map((r) =>
        r.id === editingRuleId
          ? {
              ...r,
              ...newRule,
              totalCharge,
            }
          : r
      );
      setRulesList(updated);
      if (onSaveCustomRules) onSaveCustomRules(updated);
      setEditingRuleId(null);
      setIsAddingRule(false);
    } else {
      // Create new
      const created = {
        id: `rule-${Date.now()}`,
        ...newRule,
        totalCharge,
        isSystem: false,
      };
      const updated = [created, ...rulesList];
      setRulesList(updated);
      if (onSaveCustomRules) onSaveCustomRules(updated);
      setIsAddingRule(false);
    }

    setNewRule({
      name: '',
      category: 'Order & Replacement',
      partItem: '',
      sfCharge: 350,
      replacementCharge: 125,
      applicableWarranty: 'Yes',
      description: '',
    });
  };

  // Edit Click
  const handleStartEditRule = (rule) => {
    setEditingRuleId(rule.id);
    setNewRule({
      name: rule.name,
      category: rule.category || 'Order & Replacement',
      partItem: rule.partItem || '',
      sfCharge: rule.sfCharge !== undefined ? rule.sfCharge : 350,
      replacementCharge: rule.replacementCharge !== undefined ? rule.replacementCharge : 125,
      applicableWarranty: rule.applicableWarranty || 'Yes',
      description: rule.description || '',
    });
    setIsAddingRule(true);
  };

  // Delete Rule
  const handleDeleteRule = (ruleId) => {
    const updated = rulesList.filter((r) => r.id !== ruleId);
    setRulesList(updated);
    if (onSaveCustomRules) onSaveCustomRules(updated);
  };

  // Reset to default
  const handleResetToDefaults = () => {
    if (window.confirm('Reset all pricing and custom rules to system factory defaults?')) {
      setFormData({ ...DEFAULT_PRICING_SETTINGS });
      setRulesList([...DEFAULT_CUSTOM_PRICING_RULES]);
      onSavePricing(DEFAULT_PRICING_SETTINGS);
      if (onSaveCustomRules) onSaveCustomRules(DEFAULT_CUSTOM_PRICING_RULES);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-4 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="my-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-xs">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Admin Pricing & Rules Management</h2>
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                  Full CRUD & Policy Center
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Configure standard rates, SF/GKK breakdown splits, custom appliance pricing, and AO Smith guidelines
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="shrink-0 flex border-b border-slate-200 bg-slate-100/70 px-4 sm:px-6 gap-1 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('standard');
              setIsAddingRule(false);
            }}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'standard'
                ? 'border-blue-600 text-blue-700 font-bold bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" />
            <span>Standard Rates & Splits</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('crud_rules')}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'crud_rules'
                ? 'border-blue-600 text-blue-700 font-bold bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Custom Pricing Rules Catalog ({rulesList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('portal_guide');
              setIsAddingRule(false);
            }}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'portal_guide'
                ? 'border-blue-600 text-blue-700 font-bold bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>AO Smith & Appointment Policy</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('store_info');
              setIsAddingRule(false);
            }}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'store_info'
                ? 'border-blue-600 text-blue-700 font-bold bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="h-3.5 w-3.5" />
            <span>Store Profile</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto scroll-smooth overscroll-contain p-4 sm:p-6 space-y-5 bg-white">
          {/* TAB 1: STANDARD SERVICE CHARGES */}
          {activeTab === 'standard' && (
            <div className="space-y-4">
              {/* Highlight Banner on Service Charge Rules */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-blue-900 space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 font-bold text-blue-950">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <span>Configured Service Charge Policies (Service Charge Only):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                  <div className="rounded-lg bg-white/90 p-2.5 border border-blue-200 font-medium">
                    <strong className="text-blue-900 block mb-0.5">1. In-Warranty Service Charges:</strong>
                    SF Only: <strong className="text-emerald-700 font-bold">₹{formData.warrantySFCharge ?? 125}</strong> | GKK Replacement: <strong className="text-emerald-700 font-bold">₹{formData.warrantyGKKCharge ?? 400}</strong>
                  </div>
                  <div className="rounded-lg bg-white/90 p-2.5 border border-blue-200 font-medium">
                    <strong className="text-blue-900 block mb-0.5">2. Out-of-Warranty & Complain Charges:</strong>
                    Out-of-Warranty (SF/GKK): <strong className="text-blue-700 font-bold">₹{formData.outWarrantyReplacementCharge ?? 400}</strong> | Complain: <strong className="text-blue-700 font-bold">₹{formData.visitCharge ?? 400}</strong>
                  </div>
                </div>
              </div>

              {/* Editable Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                {/* Complain Visit Charge */}
                <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/50">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Complain Visit Charge (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.visitCharge}
                      onChange={(e) => setFormData({ ...formData, visitCharge: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white pl-7 pr-3 py-2 text-sm font-mono font-bold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Standard Complain service inspection (Fixed ₹400)</p>
                </div>

                {/* In-Warranty SF Service Charge */}
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
                  <label className="block text-xs font-bold text-emerald-950 mb-1">
                    In-Warranty SF Charge (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.warrantySFCharge ?? 125}
                      onChange={(e) => setFormData({ ...formData, warrantySFCharge: Number(e.target.value) })}
                      className="w-full rounded-lg border border-emerald-300 bg-white pl-7 pr-3 py-2 text-sm font-mono font-bold text-emerald-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-emerald-800 mt-1">When only SF is selected in warranty (₹125)</p>
                </div>

                {/* Installation Base */}
                <div className="rounded-lg border border-slate-200 p-3 bg-slate-50/50">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Installation Charge (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.installationBaselineCharge ?? 0}
                      onChange={(e) => setFormData({ ...formData, installationBaselineCharge: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white pl-7 pr-3 py-2 text-sm font-mono font-bold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Newly purchased unit setup (₹0 Free)</p>
                </div>
              </div>

              {/* In-Warranty GKK & Out-of-Warranty Charges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-2">
                  <label className="block text-xs font-bold text-emerald-950">
                    In-Warranty GKK Service Charge (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.warrantyGKKCharge ?? 400}
                      onChange={(e) => setFormData({ ...formData, warrantyGKKCharge: Number(e.target.value) })}
                      className="w-full rounded-lg border border-emerald-300 bg-white pl-7 pr-3 py-2 text-sm font-mono font-bold text-emerald-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    In-Warranty GKK Replacement Service Charge (₹400)
                  </p>
                </div>

                <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3.5 space-y-2">
                  <label className="block text-xs font-bold text-blue-950">
                    Out-of-Warranty Service Charge (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.outWarrantyReplacementCharge ?? 400}
                      onChange={(e) => setFormData({ ...formData, outWarrantyReplacementCharge: Number(e.target.value) })}
                      className="w-full rounded-lg border border-blue-300 bg-white pl-7 pr-3 py-2 text-sm font-mono font-bold text-blue-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-blue-800">
                    Out-of-Warranty SF/GKK Service Charge (₹400 Fixed)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM PRICING RULES CATALOG (CRUD) */}
          {activeTab === 'crud_rules' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-blue-600" />
                    Custom Appliance & Part Pricing Rules (Admin CRUD)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add, edit, or delete customized rates for specific models like Revito GKK, ESF, Membrane, etc.
                  </p>
                </div>

                {!isAddingRule && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRuleId(null);
                      setNewRule({
                        name: '',
                        category: 'Order & Replacement',
                        partItem: '',
                        sfCharge: 350,
                        replacementCharge: 125,
                        applicableWarranty: 'Yes',
                        description: '',
                      });
                      setIsAddingRule(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add New Pricing Rule
                  </button>
                )}
              </div>

              {/* Add / Edit Form */}
              {isAddingRule && (
                <form
                  onSubmit={handleSaveCustomRule}
                  className="rounded-xl border-2 border-blue-300 bg-blue-50/40 p-4 space-y-3.5 shadow-sm animate-fadeIn"
                >
                  <div className="flex items-center justify-between border-b border-blue-200 pb-2">
                    <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                      <Edit2 className="h-3.5 w-3.5 text-blue-700" />
                      {editingRuleId ? 'Edit Pricing Rule' : 'Create New Pricing Rule'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingRule(false)}
                      className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Rule Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Revito GKK with ESF, RO Membrane..."
                        value={newRule.name}
                        onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Task Category
                      </label>
                      <select
                        value={newRule.category}
                        onChange={(e) => setNewRule({ ...newRule, category: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="Order & Replacement">Order & Replacement</option>
                        <option value="Order">Order [Parts Delivery]</option>
                        <option value="Complain">Complain Service</option>
                        <option value="Installation">Installation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Part / Item Identifier
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. GPRD501, GKK1, GKK2, SF-350"
                        value={newRule.partItem}
                        onChange={(e) => setNewRule({ ...newRule, partItem: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Warranty Condition
                      </label>
                      <select
                        value={newRule.applicableWarranty}
                        onChange={(e) => setNewRule({ ...newRule, applicableWarranty: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="Yes">In-Warranty (Yes)</option>
                        <option value="No">Out-of-Warranty (No)</option>
                        <option value="Both">Both (Applicable to all)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        SF / Sediment Filter Base Fee (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newRule.sfCharge}
                        onChange={(e) => setNewRule({ ...newRule, sfCharge: Number(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Replacement / Service Fee (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newRule.replacementCharge}
                        onChange={(e) => setNewRule({ ...newRule, replacementCharge: Number(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-xs">
                      Policy Description / Note
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 350sf + 125 replacement charge in warranty..."
                      value={newRule.description}
                      onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-blue-200">
                    <span className="text-xs font-bold text-blue-900">
                      Calculated Total Charge: <span className="text-emerald-700 font-mono text-sm">₹{Number(newRule.sfCharge || 0) + Number(newRule.replacementCharge || 0)}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingRule(false)}
                        className="px-3 py-1 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 text-xs font-bold shadow-xs cursor-pointer"
                      >
                        {editingRuleId ? 'Update Rule' : 'Save Rule'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Rules List Table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Rule / Appliance Item</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Warranty</th>
                      <th className="px-3 py-2.5 text-right">SF Fee</th>
                      <th className="px-3 py-2.5 text-right">Service / Repl.</th>
                      <th className="px-3 py-2.5 text-right font-extrabold">Total Fee</th>
                      <th className="px-3 py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                    {rulesList.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900">{r.name}</div>
                          {r.description && (
                            <div className="text-[10px] text-slate-500 truncate max-w-xs">{r.description}</div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            {r.category}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              r.applicableWarranty === 'Yes'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : r.applicableWarranty === 'No'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}
                          >
                            {r.applicableWarranty === 'Yes' ? 'In-Warranty' : r.applicableWarranty === 'No' ? 'Out-Warranty' : 'Universal'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                          ₹{r.sfCharge || 0}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                          ₹{r.replacementCharge || 0}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-blue-700 text-sm">
                          ₹{r.totalCharge || (Number(r.sfCharge || 0) + Number(r.replacementCharge || 0))}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEditRule(r)}
                              className="rounded p-1 text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Edit Rule"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRule(r.id)}
                              className="rounded p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete Rule"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: AO SMITH PORTAL & APPOINTMENT GUIDELINES */}
          {activeTab === 'portal_guide' && (
            <div className="space-y-4 text-xs">
              {/* Guide 1: Complaint to GKK Order Conversion */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3 shadow-xs">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      AO Smith Portal: Complaint to GKK Order Reversion Workflow
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      When a technician attends a Complaint visit and discovers that a GKK replacement kit is needed
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-blue-200 text-slate-700">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-700 shrink-0">Step 1:</span>
                    <span>
                      Open the official AO Smith Pureit portal (<code>aosmithpureit.my.site.com</code>) and search the Case ID to open its <strong>Details</strong> view.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-700 shrink-0">Step 2:</span>
                    <span>
                      Click on the <strong>Related</strong> (or Reverted) tab located right beside the Details header.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-700 shrink-0">Step 3:</span>
                    <span>
                      Click <strong>"New Order"</strong> and select the required kit (e.g. <code>GPRD501 NEW PUREIT REVITO GKK WITH ESF Rs4300</code> or <code>GKK1 / GKK2</code>).
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-700 shrink-0">Step 4:</span>
                    <span>
                      In this Shubh Sales app, click <strong>"Convert to GKK Order & Reassign"</strong> to reassign the order to the same technician. The case status in the app automatically switches from <em>Complain</em> to <em>Order</em> with the updated rate.
                    </span>
                  </div>
                </div>
              </div>

              {/* Guide 2: Appointment Date vs Closing Date Rule */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3 shadow-xs">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-600 text-white font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      Appointment Date vs Task Closing Date Synchronization Rule
                    </h4>
                    <p className="text-[11px] text-amber-900 font-semibold">
                      Job Assign Date and Closing Date must be the same before closing!
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-amber-200 text-slate-700">
                  <p className="text-[11px] text-amber-950 font-medium">
                    ⚠️ <strong>Audit Policy:</strong> Agar Job Assign Date aur Closing Date same nahi hai, to AO Smith / Pureit company portal me jakar Appointment Date ko future / current closing date me reschedule change karo, aur fir case close karo.
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Use the 1-click <em>"Sync Date to Today"</em> button on any case to instantly align the app's record with today's live completion date.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STORE PROFILE */}
          {activeTab === 'store_info' && (
            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Tagline
                </label>
                <input
                  type="text"
                  value={formData.businessTagline || ''}
                  onChange={(e) => setFormData({ ...formData, businessTagline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    Service Locality
                  </label>
                  <input
                    type="text"
                    value={formData.locationArea}
                    onChange={(e) => setFormData({ ...formData, locationArea: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    Helpline Contact
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 flex items-center justify-between border-t border-slate-200 px-4 sm:px-6 py-3 bg-slate-50 text-xs">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
            >
              Close
            </button>
            <button
              type="button"
              id="btn-save-admin-pricing"
              onClick={handleSaveStandardPricing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 font-bold text-white hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Saved Changes!
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Configurations
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
