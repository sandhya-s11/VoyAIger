import express from 'express';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { sendBookingConfirmationEmail } from '../config/mailer.js';
import { createNotification } from './notifications.js';

const router = express.Router();

router.post('/create', async (req, res) => {
  try {
    const { userId, bookingType, bookingDetails, amount, passengerDetails } = req.body;

    if (!userId || !bookingType || !bookingDetails || !amount || !passengerDetails) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const bookingId = `VYG${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const booking = await Booking.create({ userId, bookingType, bookingDetails, amount, bookingId, passengerDetails });

    // Send confirmation email
    const user = await User.findById(userId);
    if (user) {
      sendBookingConfirmationEmail(user.email, user.name, booking).catch(console.error);
      createNotification(
        userId,
        'booking_confirmation',
        `Booking Confirmed! 🎉`,
        `Your ${bookingType} booking (${bookingId}) for ₹${amount.toLocaleString('en-IN')} is confirmed.`,
        `/ticket/${bookingId}`
      );
    }

    res.status(201).json({ message: 'Booking successful!', booking });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ message: 'Booking failed', error: err.message });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

router.get('/:bookingId', async (req, res) => {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching booking' });
  }
});

router.patch('/cancel/:bookingId', async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { bookingId: req.params.bookingId },
      { status: 'cancelled' },
      { new: true }
    );
    if (booking) {
      createNotification(
        booking.userId,
        'general',
        'Booking Cancelled',
        `Your booking ${booking.bookingId} has been cancelled.`,
        '/dashboard'
      );
    }
    res.json({ message: 'Booking cancelled', booking });
  } catch (err) {
    res.status(500).json({ message: 'Error cancelling booking' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting booking' });
  }
});

export default router;
