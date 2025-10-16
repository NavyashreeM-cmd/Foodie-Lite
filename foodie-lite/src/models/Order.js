import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String,
  price: Number,
  qty: Number,
});

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  items: [orderItemSchema],
  subtotal: Number,
  deliveryFee: Number,
  total: Number,
  status: { type: String, enum: ['pending','confirmed','preparing','out_for_delivery','delivered','cancelled'], default: 'pending' },
  paid: { type: Boolean, default: false },
  deliveryBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  address: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
