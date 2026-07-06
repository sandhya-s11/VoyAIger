import express from 'express';
import Destination from '../models/Destination.js';

const router = express.Router();

const SEED_DESTINATIONS = [
  { name: 'Goa', country: 'India', category: 'beach', description: 'Sun-kissed beaches, vibrant nightlife, Portuguese heritage, and fresh seafood make Goa India\'s most beloved coastal escape.', imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800', rating: 4.7, minPrice: 8000, popular: true },
  { name: 'Manali', country: 'India', category: 'mountain', description: 'Nestled in the Himalayas, Manali offers breathtaking snow-capped peaks, adventure sports, and serene valleys perfect for every traveler.', imageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800', rating: 4.8, minPrice: 10000, popular: true },
  { name: 'Jaipur', country: 'India', category: 'heritage', description: 'The Pink City dazzles with majestic forts, ornate palaces, vibrant bazaars, and rich Rajasthani culture at every corner.', imageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800', rating: 4.6, minPrice: 7000, popular: true },
  { name: 'Kerala', country: 'India', category: 'beach', description: 'God\'s Own Country — tranquil backwaters, lush tea gardens, Ayurvedic retreats, and pristine beaches await in Kerala.', imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800', rating: 4.9, minPrice: 12000, popular: true },
  { name: 'Leh Ladakh', country: 'India', category: 'adventure', description: 'A high-altitude desert paradise with dramatic landscapes, ancient monasteries, and the world\'s highest motorable roads.', imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', rating: 4.9, minPrice: 18000, popular: true },
  { name: 'Mumbai', country: 'India', category: 'city', description: 'The City of Dreams — Bollywood, street food, colonial architecture, and an electric energy that never sleeps.', imageUrl: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800', rating: 4.4, minPrice: 6000, popular: false },
  { name: 'Rishikesh', country: 'India', category: 'adventure', description: 'The Yoga Capital of the World, famous for white-water rafting, bungee jumping, and spiritual retreats on the Ganges.', imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800', rating: 4.7, minPrice: 5000, popular: false },
  { name: 'Andaman Islands', country: 'India', category: 'beach', description: 'Crystal-clear turquoise waters, pristine coral reefs, and untouched white-sand beaches make Andaman a tropical paradise.', imageUrl: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800', rating: 4.8, minPrice: 20000, popular: true },
  { name: 'Varanasi', country: 'India', category: 'heritage', description: 'One of the world\'s oldest living cities — the ghats, Ganga Aarti, and ancient temples offer a profound spiritual experience.', imageUrl: 'https://images.unsplash.com/photo-1561361058-c24e01238a46?w=800', rating: 4.5, minPrice: 5000, popular: false },
  { name: 'Darjeeling', country: 'India', category: 'mountain', description: 'The Queen of Hills — famous for its tea gardens, toy train, and stunning views of Kanchenjunga at sunrise.', imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800', rating: 4.6, minPrice: 9000, popular: false },
  { name: 'Coorg', country: 'India', category: 'mountain', description: 'Scotland of India — misty coffee plantations, waterfalls, and lush green hills make Coorg a perfect weekend retreat.', imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', rating: 4.5, minPrice: 8000, popular: false },
  { name: 'Agra', country: 'India', category: 'heritage', description: 'Home to the iconic Taj Mahal, Agra Fort, and Fatehpur Sikri — a UNESCO World Heritage treasure trove.', imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800', rating: 4.6, minPrice: 6000, popular: true },
];

// Seed if empty
const seedDestinations = async () => {
  const count = await Destination.countDocuments();
  if (count === 0) {
    await Destination.insertMany(SEED_DESTINATIONS);
    console.log('Destinations seeded');
  }
};
seedDestinations();

router.get('/', async (req, res) => {
  try {
    const destinations = await Destination.find().sort({ popular: -1, rating: -1 });
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching destinations' });
  }
});

router.get('/popular', async (req, res) => {
  try {
    const destinations = await Destination.find({ popular: true }).limit(6);
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching popular destinations' });
  }
});

router.get('/category/:category', async (req, res) => {
  try {
    const destinations = await Destination.find({ category: req.params.category });
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching destinations' });
  }
});

router.get('/search', async (req, res) => {
  try {
    const q = req.query.q;
    const destinations = await Destination.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { country: { $regex: q, $options: 'i' } },
      ]
    });
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ message: 'Error searching destinations' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const dest = await Destination.findById(req.params.id);
    if (!dest) return res.status(404).json({ message: 'Destination not found' });
    res.json(dest);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching destination' });
  }
});

export default router;
