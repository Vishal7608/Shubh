export const DEFAULT_PRICING_SETTINGS = {
  visitCharge: 400, // Fixed ₹400 for Complain / Service Visit
  deliveryCharge: 400, // Fixed ₹400 for Out of Warranty Order / GKK
  warrantySFCharge: 125, // In-Warranty SF replacement service charge = ₹125
  warrantyGKKCharge: 400, // In-Warranty GKK replacement service charge = ₹400
  outWarrantyReplacementCharge: 400, // Out of Warranty replacement service charge = ₹400 (both SF and GKK)
  installationBaselineCharge: 0, // ₹0 Free for newly purchased Installation
  businessName: 'SHUBH SALES & SERVICES',
  businessTagline: 'Home Appliance Sales, Installation & Repair Specialists',
  locationArea: 'Katargam, Surat, Gujarat - 395004',
  contactPhone: '+91 98251 44789',
};

// Initial CRUD-ready Pricing Rules Catalog
export const DEFAULT_CUSTOM_PRICING_RULES = [
  {
    id: 'rule-sf-in-warranty',
    name: 'SF Replacement (In-Warranty)',
    category: 'Order',
    partItem: 'SF',
    replacementCharge: 125,
    totalCharge: 125,
    applicableWarranty: 'Yes',
    description: 'In-Warranty SF replacement service charge = ₹125',
    isSystem: true,
  },
  {
    id: 'rule-gkk-in-warranty',
    name: 'GKK Replacement (In-Warranty)',
    category: 'Order',
    partItem: 'GKK',
    replacementCharge: 400,
    totalCharge: 400,
    applicableWarranty: 'Yes',
    description: 'In-Warranty GKK replacement service charge = ₹400',
    isSystem: true,
  },
  {
    id: 'rule-sf-out-warranty',
    name: 'SF Replacement (Out-of-Warranty)',
    category: 'Order',
    partItem: 'SF',
    replacementCharge: 400,
    totalCharge: 400,
    applicableWarranty: 'No',
    description: 'Out-of-Warranty SF replacement service charge = ₹400',
    isSystem: true,
  },
  {
    id: 'rule-gkk-out-warranty',
    name: 'GKK Replacement (Out-of-Warranty)',
    category: 'Order',
    partItem: 'GKK',
    replacementCharge: 400,
    totalCharge: 400,
    applicableWarranty: 'No',
    description: 'Out-of-Warranty GKK replacement service charge = ₹400',
    isSystem: true,
  },
  {
    id: 'rule-complain-visit',
    name: 'Complain Service / Fault Visit',
    category: 'Complain',
    partItem: 'General Service',
    replacementCharge: 400,
    totalCharge: 400,
    applicableWarranty: 'No',
    description: 'Standard repair / visit service charge for complaint = ₹400',
    isSystem: true,
  },
  {
    id: 'rule-installation-free',
    name: 'New Installation (Newly Purchased)',
    category: 'Installation',
    partItem: 'New Unit',
    replacementCharge: 0,
    totalCharge: 0,
    applicableWarranty: 'Yes',
    description: 'Newly purchased appliance initial installation = ₹0 (Free)',
    isSystem: true,
  },
];

/**
 * Returns today's live date string in YYYY-MM-DD format (local timezone)
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date string to a clean readable Indian format (e.g., 22 Aug 2026)
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

/**
 * Helper to check if an item is SF / SF-350 Sediment Filter
 */
export function isSFItem(item) {
  if (!item) return false;
  const str = String(item).toUpperCase();
  return str.includes('SF') || str.includes('350');
}

/**
 * Helper to check if an item is GKK1 or GKK2 Germ Kill Kit or Revito GKK
 */
export function isGKKItem(item) {
  if (!item) return false;
  const str = String(item).toUpperCase();
  return str.includes('GKK') || str.includes('REVITO') || str === 'GKK1' || str === 'GKK2';
}

/**
 * Auto-derives the charge type based on task type:
 * - "Visit charge" for Installation and Complain
 * - "Delivery charge" for Order (GKK1, GKK2, SF-350)
 */
export function deriveChargeType(taskType) {
  if (
    taskType === 'Order' ||
    taskType === 'Order [What they do ggk replace or sf]' ||
    taskType === 'Order & Replacement'
  ) {
    return 'Delivery charge';
  }
  return 'Visit charge';
}

/**
 * Returns detailed charge breakdown for any combination of task, item, and warranty status:
 * 1. In-Warranty:
 *    - SF: ₹125 Service / Replacement Charge
 *    - GKK: ₹400 Service / Replacement Charge
 * 2. Out-of-Warranty:
 *    - SF / GKK: ₹400 Service / Replacement Charge
 * 3. Complain: Fixed ₹400 Service Charge
 * 4. Installation: ₹0 Free
 */
export function getChargeBreakdown(
  taskType,
  orderItem = 'SF',
  warrantyStatus = 'No',
  pricing = DEFAULT_PRICING_SETTINGS
) {
  if (taskType === 'Installation') {
    return {
      sfAmount: 0,
      replacementAmount: pricing.installationBaselineCharge ?? 0,
      totalAmount: pricing.installationBaselineCharge ?? 0,
      breakdownText: '₹0 Free Installation',
      label: 'Free Installation',
    };
  }

  const isWarranty = warrantyStatus === 'Yes' || warrantyStatus === true;
  const isOrderOrReplacement =
    taskType === 'Order' ||
    taskType === 'Order [What they do ggk replace or sf]' ||
    taskType === 'Order & Replacement';

  if (isOrderOrReplacement) {
    const isPureSF = isSFItem(orderItem) && !isGKKItem(orderItem);

    if (isWarranty) {
      if (isPureSF) {
        const repCharge = pricing.warrantySFCharge ?? 125;
        return {
          sfAmount: 0,
          replacementAmount: repCharge,
          totalAmount: repCharge,
          breakdownText: `In-Warranty SF Service Charge: ₹${repCharge}`,
          label: 'In-Warranty SF (₹125)',
        };
      } else {
        const gkkCharge = pricing.warrantyGKKCharge ?? 400;
        return {
          sfAmount: 0,
          replacementAmount: gkkCharge,
          totalAmount: gkkCharge,
          breakdownText: `In-Warranty GKK Service Charge: ₹${gkkCharge}`,
          label: 'In-Warranty GKK (₹400)',
        };
      }
    } else {
      // Out of warranty: both SF and GKK are ₹400
      const outCharge = pricing.outWarrantyReplacementCharge ?? pricing.deliveryCharge ?? 400;
      return {
        sfAmount: 0,
        replacementAmount: outCharge,
        totalAmount: outCharge,
        breakdownText: `Out-of-Warranty Service Charge: ₹${outCharge}`,
        label: `Out-of-Warranty ${isPureSF ? 'SF' : 'GKK'} (₹${outCharge})`,
      };
    }
  }

  // Complain / Service Visit
  const compCharge = pricing.visitCharge ?? 400;
  return {
    sfAmount: 0,
    replacementAmount: compCharge,
    totalAmount: compCharge,
    breakdownText: `Complain Service Charge: ₹${compCharge}`,
    label: 'Complain Service (₹400)',
  };
}

/**
 * Calculates the default charge amount from active admin pricing settings & warranty rules
 */
export function calculateDefaultCharge(
  taskType,
  orderItem = 'GKK1',
  warrantyStatus = 'No',
  pricing = DEFAULT_PRICING_SETTINGS
) {
  const breakdown = getChargeBreakdown(taskType, orderItem, warrantyStatus, pricing);
  return breakdown.totalAmount;
}

/**
 * Helper to calculate expected charge for any case item
 */
export function getExpectedCharge(caseItem, pricing = DEFAULT_PRICING_SETTINGS) {
  const task = caseItem.completedTaskType || caseItem.taskType;
  const item = caseItem.completedOrderItem || caseItem.orderItem;
  const warranty = caseItem.warrantyStatus;

  return calculateDefaultCharge(task, item, warranty, pricing);
}

/**
 * Optional helper to suggest a template Case ID if needed, but manual admin input is primary.
 */
export function generateNextCaseId(existingCases = [], customDate) {
  const dateStr = customDate || getTodayDateString();
  const compactDate = dateStr.replace(/-/g, '');
  const prefix = `SS-${compactDate}-`;

  // Find all cases matching today's prefix
  const matchingNumbers = existingCases
    .filter((c) => c.id && c.id.startsWith(prefix))
    .map((c) => {
      const suffix = c.id.replace(prefix, '');
      const num = parseInt(suffix, 10);
      return isNaN(num) ? 0 : num;
    });

  const nextNum = (matchingNumbers.length > 0 ? Math.max(...matchingNumbers) : 0) + 1;
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

/**
 * Checks if the case qualifies for the "Same-Day Closure" tag:
 * Complaint date, Assign date, and Completion date all match.
 */
export function checkIsSameDayClosure(caseItem) {
  if (!caseItem.complaintDate || !caseItem.assignDate || !caseItem.completionDate) {
    return false;
  }
  return (
    caseItem.complaintDate === caseItem.assignDate &&
    caseItem.assignDate === caseItem.completionDate
  );
}

/**
 * Runs the comprehensive verification checklist for a case based on 3 primary audit pillars:
 * 1. Assigned Date & Task Closing Date must be same as live date (today)
 * 2. Assigned Task vs Job Action performed by Technician
 * 3. Verified Charges (Installation ₹0 Free, Order ₹400 Fixed, Complain ₹400 Fixed)
 */
export function evaluateVerificationRules(caseItem, pricing = DEFAULT_PRICING_SETTINGS) {
  const rules = [];
  const today = getTodayDateString();

  // 1. RULE 1: Assigned Date & Task Closing Date must match live date (today)
  const isAssignDateToday = caseItem.assignDate === today;
  const isCompletionDateToday = (caseItem.completionDate || today) === today;
  const isDateSynced = isAssignDateToday && isCompletionDateToday;

  rules.push({
    id: 'live-date-sync',
    title: '1. Live Date Verification (Assign & Close Date)',
    description: `Assign Date: ${formatDate(caseItem.assignDate)} | Closing Date: ${formatDate(caseItem.completionDate || today)} (Live Date: ${formatDate(today)})`,
    applicable: true,
    passed: isDateSynced,
    failureReason: !isAssignDateToday
      ? `Assign date (${formatDate(caseItem.assignDate)}) does not match today's live date (${formatDate(today)}). Auto-update to live date required.`
      : !isCompletionDateToday
      ? `Completion date (${formatDate(caseItem.completionDate)}) does not match today's live date (${formatDate(today)}).`
      : undefined,
  });

  // 2. RULE 2: Assigned Task vs Job Action by Technician
  const effectiveCompletedTask = caseItem.completedTaskType || caseItem.taskType;
  const isOrderAssigned =
    caseItem.taskType === 'Order' ||
    caseItem.taskType === 'Order [What they do ggk replace or sf]' ||
    caseItem.taskType === 'Order & Replacement';
  const isOrderCompleted =
    effectiveCompletedTask === 'Order' ||
    effectiveCompletedTask === 'Order [What they do ggk replace or sf]' ||
    effectiveCompletedTask === 'Order & Replacement';

  const assignedOrderItem = isOrderAssigned ? (caseItem.orderItem || 'GKK1') : undefined;
  const completedOrderItem = isOrderCompleted ? (caseItem.completedOrderItem || caseItem.orderItem || 'GKK1') : undefined;

  const isTaskMatching =
    caseItem.taskType === effectiveCompletedTask &&
    (!isOrderAssigned || assignedOrderItem === completedOrderItem);

  rules.push({
    id: 'task-action-match',
    title: '2. Assigned Task vs Technician Job Action',
    description: `Assigned: "${caseItem.taskType}${assignedOrderItem ? ` [${assignedOrderItem}]` : ''}${caseItem.complaintIssue ? ` (${caseItem.complaintIssue})` : ''}" → Done: "${effectiveCompletedTask}${completedOrderItem ? ` [${completedOrderItem}]` : ''}${caseItem.technicianActionDetail ? ` (${caseItem.technicianActionDetail})` : ''}"`,
    applicable: true,
    passed: isTaskMatching,
    failureReason: isTaskMatching
      ? undefined
      : `Deviation Detected: Assigned "${caseItem.taskType}${assignedOrderItem ? ` [${assignedOrderItem}]` : ''}" but technician completed "${effectiveCompletedTask}${completedOrderItem ? ` [${completedOrderItem}]` : ''}". Pureit/AO Smith portal update required!`,
  });

  // 3. RULE 3: Charge Amount Verification & Billing (In Warranty: SF-350 ₹125, GKK1/GKK2 ₹400; Installation ₹0; Out of Warranty: ₹400)
  const isInstallation = caseItem.taskType === 'Installation' || effectiveCompletedTask === 'Installation';
  const isWarranty = caseItem.warrantyStatus === 'Yes';
  const effectiveOrderItem = completedOrderItem || assignedOrderItem;
  const expectedCharge = getExpectedCharge(caseItem, pricing);

  const recordedCharge = caseItem.chargeAmount !== undefined ? caseItem.chargeAmount : expectedCharge;
  const chargeAmountValid = recordedCharge === expectedCharge;
  const serviceBill = caseItem.serviceBillAmount !== undefined ? caseItem.serviceBillAmount : recordedCharge;
  const billMatches = serviceBill === expectedCharge;

  let chargeDesc = '';
  if (isInstallation) {
    chargeDesc = 'Installation is ₹0 Free (No Charge). Target: ₹0.';
  } else if (isWarranty) {
    if (isSFItem(effectiveOrderItem)) {
      chargeDesc = `In Warranty: SF-350 Replacement / Delivery Charge is ₹125. Recorded: ₹${serviceBill}.`;
    } else if (isGKKItem(effectiveOrderItem)) {
      chargeDesc = `In Warranty: GKK1/GKK2 Replacement / Delivery Charge is ₹400. Recorded: ₹${serviceBill}.`;
    } else {
      chargeDesc = `In Warranty Service: Target ₹${expectedCharge}. Recorded: ₹${serviceBill}.`;
    }
  } else {
    chargeDesc = `Out of Warranty: Standard Fixed Charge ₹400 (${caseItem.chargeType || 'Visit charge'}). Recorded: ₹${serviceBill}.`;
  }

  rules.push({
    id: 'charge-verification',
    title: '3. Charge Verification & Billing',
    description: chargeDesc,
    applicable: true,
    passed: chargeAmountValid && billMatches,
    failureReason: !chargeAmountValid
      ? `Charge amount ₹${recordedCharge} does not match policy (In Warranty: SF-350 ₹125, GKK1/GKK2 ₹400; Out of Warranty: ₹400). Expected: ₹${expectedCharge}.`
      : !billMatches
      ? `Collected service bill (₹${serviceBill}) differs from expected policy charge (₹${expectedCharge}).`
      : undefined,
  });

  // 4. RULE 4: Red Zone Remark / Audio Note (if deviated or Red Zone)
  const isRedZone = caseItem.status === 'Red Zone' || !isTaskMatching || caseItem.visitOutcome === 'Not completed as assigned';
  const hasRemarkOrAudio = Boolean(
    (caseItem.remark && caseItem.remark.trim().length > 0) ||
    (caseItem.technicianActionDetail && caseItem.technicianActionDetail.trim().length > 0) ||
    caseItem.voiceNoteUrl
  );

  rules.push({
    id: 'deviation-remark',
    title: '4. Deviation Reason & Action Note',
    description: isRedZone
      ? 'Mandatory: Technician resolution detail or remark explaining on-site deviation.'
      : 'Standard execution without deviation.',
    applicable: isRedZone,
    passed: !isRedZone || hasRemarkOrAudio,
    failureReason: isRedZone && !hasRemarkOrAudio
      ? 'Task action deviated from assignment. Please record the actual work note or audio recording.'
      : undefined,
  });

  return rules;
}

/**
 * Checks if a case has any unverified audit items that require updating
 * customer details on the Pureit / AO Smith portal.
 */
export function checkRequiresPortalUpdate(caseItem) {
  const rules = evaluateVerificationRules(caseItem);
  const failedRules = rules.filter((r) => r.applicable && !r.passed);

  const reasons = failedRules.map((r) => r.failureReason || r.title);
  const requiresUpdate = failedRules.length > 0 && !caseItem.portalUpdateConfirmed;

  return {
    requiresUpdate,
    reasons,
    message: 'Pureit / AO Smith ki website pe jaakar Customer Details & Task Action update karo!',
  };
}

/**
 * Determines whether a case is ready for final admin closure.
 */
export function validateCaseClosure(caseItem) {
  const rules = evaluateVerificationRules(caseItem);
  const applicableRules = rules.filter((r) => r.applicable);
  const failedRules = applicableRules.filter((r) => !r.passed);
  const isSameDay = checkIsSameDayClosure(caseItem);
  const portalCheck = checkRequiresPortalUpdate(caseItem);

  return {
    canClose: failedRules.length === 0,
    failedRules,
    isSameDay,
    portalUpdateNeeded: portalCheck.requiresUpdate,
  };
}

/**
 * Checks if Assign Date and Closing Date match, providing guidance if rescheduling is required
 */
export function checkAppointmentDateSync(caseItem, referenceDate = getTodayDateString()) {
  const assignDate = caseItem.assignDate;
  const closingDate = caseItem.completionDate || referenceDate;
  const isSynced = assignDate === closingDate;

  return {
    isSynced,
    assignDate,
    closingDate,
    shortNotice: !isSynced
      ? 'Assign Date aur Closing Date alag hai: AO Smith me Appointment Date reschedule karein, fir close karein.'
      : 'Assign Date & Closing Date perfectly matched.',
    detailedInstruction: !isSynced
      ? 'Rule Notice: Job Assign Date aur Closing Date must be the same. Agar Assign Date aur Closing Date same nahi hai to AO Smith portal me jakar Appointment Date ko current/future date me change/reschedule karo and then Close it.'
      : 'Live appointment date verification passed.',
  };
}

/**
 * AO Smith Complaint to GKK Order Conversion Workflow Helper
 */
export function getAOSmithComplaintToOrderGuide(caseItem) {
  return {
    title: 'AO Smith Complaint to GKK Order Conversion Guide',
    caseId: caseItem.id,
    steps: [
      {
        step: 1,
        title: 'Open AO Smith Portal & Locate Case',
        instruction: `AO Smith Pureit portal (aosmithpureit.my.site.com) par Case ID "${caseItem.id}" open karke "Details" view me jao.`,
      },
      {
        step: 2,
        title: 'Click "Related" Tab',
        instruction: 'Details ke bagal me diye gaye "Related" (ya Reverted) tab par click karo.',
      },
      {
        step: 3,
        title: 'Generate New GKK Order',
        instruction: 'Related tab me "New Order" select karo aur required GKK (e.g. GPRD501 NEW PUREIT REVITO GKK WITH ESF ya GKK1/GKK2) generate karo.',
      },
      {
        step: 4,
        title: 'Reassign to Visiting Technician in App',
        instruction: `Jis technician (${caseItem.technician}) ne complaint attend kiya tha, usi technician ko app me order reassign karo. Case ka status Complaint se switch hokar Order me convert ho jayega.`,
      },
    ],
    pricingSummary: {
      inWarranty: 'In-Warranty GKK: ₹350 SF (Sediment Filter) + ₹125 Replacement Charge = ₹475',
      outOfWarranty: 'Out-of-Warranty GKK: ₹350 SF + ₹400 Replacement Charge = ₹750',
    },
  };
}

