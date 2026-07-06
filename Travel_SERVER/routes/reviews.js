import express from 'express';
import Review from '../models/Review.js';

const router = express.Router();

router.post('/create', async (req, res) => {
  try {
    const { user, targetType, targetName, rating, comment } = req.body;
    const review = await Review.create({ user: user.id, targetType, targetName, rating, comment });
    const populated = await review.populate('user', 'name');
    res.status(201).json({ message: 'Review submitted', data: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit review', error: err.message });
  }
});

router.get('/target/:targetName', async (req, res) => {
  try {
    const reviews = await Review.find({ targetName: req.params.targetName })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ data: reviews });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const reviews = await Review.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting review' });
  }
});

export default router;
