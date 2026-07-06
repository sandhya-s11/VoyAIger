import express from 'express';
import Trip from '../models/Trip.js';

const router = express.Router();

const generateItinerary = (destination, days) => {
  const slots = [
    `Morning: Arrive & explore ${destination} old town | Afternoon: Local cuisine tour | Evening: Sunset viewpoint`,
    `Morning: Famous landmarks & museums | Afternoon: Guided heritage walk | Evening: Cultural show`,
    `Morning: Adventure activities & nature | Afternoon: Scenic viewpoint trek | Evening: Local market shopping`,
    `Morning: Beach / park relaxation | Afternoon: Water sports or spa | Evening: Seafood dinner`,
    `Morning: Day trip to nearby attraction | Afternoon: Photography walk | Evening: Rooftop dining`,
    `Morning: Shopping & souvenirs | Afternoon: Cooking class or workshop | Evening: Farewell dinner`,
    `Morning: Sunrise hike or yoga | Afternoon: Museum or art gallery | Evening: Nightlife & entertainment`,
  ];
  return Array.from({ length: days }, (_, i) => ({
    day: `Day ${i + 1}`,
    activity: slots[i % slots.length],
  }));
};

router.post('/generate', async (req, res) => {
  try {
    const { userId, destination, days, budget, travelType, travelers } = req.body;
    const itinerary = generateItinerary(destination, parseInt(days));
    const trip = await Trip.create({ userId, destination, days, budget, travelType, travelers, itinerary });
    res.json({ message: 'Trip generated successfully', data: trip });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching trips' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const trips = await Trip.find().sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching trips' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Trip.findByIdAndDelete(req.params.id);
    res.json({ message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting trip' });
  }
});

export default router;
