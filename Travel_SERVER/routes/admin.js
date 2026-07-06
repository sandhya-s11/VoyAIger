import express from 'express';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Trip from '../models/Trip.js';
import Destination from '../models/Destination.js';
import Review from '../models/Review.js';

const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalBookings, totalTrips, totalDestinations, totalReviews, revenueData] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Trip.countDocuments(),
      Destination.countDocuments(),
      Review.countDocuments(),
      Booking.aggregate([{ $match: { status: 'confirmed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    res.json({
      totalUsers, totalBookings, totalTrips, totalDestinations, totalReviews,
      totalRevenue: revenueData[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting user' });
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(bookings.map(b => ({ id: b._id, bookingId: b.bookingId, bookingType: b.bookingType, amount: b.amount, status: b.status, passengerDetails: b.passengerDetails, bookingDetails: b.bookingDetails, user: b.userId, createdAt: b.createdAt })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

router.get('/trips', async (req, res) => {
  try {
    const trips = await Trip.find().sort({ createdAt: -1 });
    res.json(trips.map(t => ({ id: t._id, destination: t.destination, days: t.days, budget: t.budget, travelType: t.travelType, userId: t.userId, createdAt: t.createdAt })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching trips' });
  }
});

router.get('/destinations', async (req, res) => {
  try {
    const destinations = await Destination.find().sort({ createdAt: -1 });
    res.json(destinations.map(d => ({ id: d._id, name: d.name, country: d.country, category: d.category, rating: d.rating, minPrice: d.minPrice, popular: d.popular })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching destinations' });
  }
});

router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(reviews.map(r => ({ id: r._id, targetName: r.targetName, targetType: r.targetType, rating: r.rating, comment: r.comment, user: r.user, createdAt: r.createdAt })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

router.delete('/reviews/:id', async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting review' });
  }
});

export default router;
