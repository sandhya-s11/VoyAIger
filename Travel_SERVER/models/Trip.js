import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  destination: { type: String, required: true },
  days: { type: Number, required: true },
  budget: { type: Number, required: true },
  travelType: { type: String, required: true },
  travelers: { type: Number, default: 1 },
  itinerary: [{ day: String, activity: String }],
}, { timestamps: true });

export default mongoose.model('Trip', tripSchema);
