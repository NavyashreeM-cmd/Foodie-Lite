import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase:true, trim:true },
  email: { type: String, required: true, unique: true, lowercase:true, trim:true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer','delivery','admin'], default: 'customer' },
  address: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
