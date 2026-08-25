import mongoose from 'mongoose';

const CaseHistorySchema = new mongoose.Schema({
  id: { type: String, required: true },
  timestamp: { type: String, required: true },
  action: { type: String, required: true },
  performedBy: { type: String, required: true },
  note: { type: String },
}, { _id: false });

const CaseSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, default: '—' },
  customerAddress: { type: String, default: 'Katargam, Surat' },
  applianceType: { type: String, default: 'Appliance Service' },
  technician: { type: String, required: true, enum: ['Patil', 'Anwar', 'Jignesh', 'Bhavesh'] },
  taskType: { type: String, required: true },
  orderItem: { type: String },
  complaintIssue: { type: String },
  complaintDate: { type: String, required: true },
  assignDate: { type: String, required: true },
  completionDate: { type: String },
  chargeType: { type: String, required: true },
  chargeAmount: { type: Number, required: true },
  warrantyStatus: { type: String, enum: ['Yes', 'No'], default: 'No' },
  deviceBillReference: { type: String },
  serviceBillAmount: { type: Number },
  status: {
    type: String,
    enum: ['Assigned', 'Red Zone', 'Verification', 'Closed', 'Pending'],
    default: 'Assigned',
    index: true,
  },
  visitOutcome: { type: String },
  isSameDayClosure: { type: Boolean, default: false },
  closedBy: { type: String },
  closedAt: { type: String },
  reassignedFrom: { type: String },
  reassignedDate: { type: String },
  reassignReason: { type: String },
  completedTaskType: { type: String },
  completedOrderItem: { type: String },
  technicianActionDetail: { type: String },
  portalUpdateConfirmed: { type: Boolean, default: false },
  remark: { type: String },
  history: { type: [CaseHistorySchema], default: [] },
}, {
  timestamps: true,
});

export const CaseModel = mongoose.models.Case || mongoose.model('Case', CaseSchema);
