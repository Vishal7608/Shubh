import mongoose from 'mongoose';

const PricingSchema = new mongoose.Schema({
  visitCharge: { type: Number, default: 400 },
  deliveryCharge: { type: Number, default: 400 },
  installationBaselineCharge: { type: Number, default: 0 },
  businessName: { type: String, default: 'SHUBH SALES & SERVICES' },
  locationArea: { type: String, default: 'Katargam, Surat' },
  contactPhone: { type: String, default: '+91 98251 44789' },
}, {
  timestamps: true,
});

export const PricingModel = mongoose.models.Pricing || mongoose.model('Pricing', PricingSchema);
