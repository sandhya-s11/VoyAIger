import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookingType: { type: String, enum: ['flight', 'hotel', 'train', 'bus', 'cab', 'package'], required: true },
  bookingDetails: {
    from: String,
    to: String,
    date: String,
    time: String,
    passengers: Number,
    guests: Number,
    days: Number,
    name: String,
    operator: String,
    type: String,
    checkin: String,
    checkout: String,
    pickup: String,
    drop: String
  },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['confirmed', 'cancelled', 'completed'], default: 'confirmed' },
  bookingId: { type: String, required: true, unique: true },
  passengerDetails: {
    name: String,
    email: String,
    phone: String
  }
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
