import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  category: { type: String, enum: ['beach', 'mountain', 'city', 'heritage', 'adventure'], required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  minPrice: { type: Number, required: true },
  popular: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Destination', destinationSchema);
