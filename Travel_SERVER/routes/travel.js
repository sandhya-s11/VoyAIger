import express from 'express';

const router = express.Router();

const AIRLINES = ['Air India', 'IndiGo', 'SpiceJet', 'Vistara', 'AirAsia'];
const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=400',
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const addMinutes = (time, mins) => {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

router.get('/flights', (req, res) => {
  const { origin = 'Delhi', destination = 'Mumbai', date } = req.query;
  const seed = (origin + destination + (date || '')).length;

  const flights = AIRLINES.map((airline, i) => {
    const depHour = String(randomInt(5, 21)).padStart(2, '0');
    const depMin = randomFrom(['00', '15', '30', '45']);
    const depTime = `${depHour}:${depMin}`;
    const durationMins = randomInt(60, 180);
    const hours = Math.floor(durationMins / 60);
    const mins = durationMins % 60;

    return {
      id: `FL${seed}${i}${Date.now().toString().slice(-4)}`,
      airline,
      flightNumber: `${airline.substring(0, 2).toUpperCase()}${randomInt(100, 999)}`,
      origin,
      destination,
      departureTime: depTime,
      arrivalTime: addMinutes(depTime, durationMins),
      duration: `${hours}h ${mins}m`,
      price: randomInt(2500, 12000),
      seatsLeft: randomInt(2, 45),
      liveStatus: Math.random() > 0.85 ? 'Delayed' : 'On Time',
      class: 'Economy',
    };
  });

  res.json({ success: true, data: flights, count: flights.length });
});

router.get('/hotels', (req, res) => {
  const { city = 'Delhi' } = req.query;

  const hotelNames = [
    `The Grand ${city}`, `${city} Marriott`, `Taj ${city}`, `Oberoi ${city}`,
    `${city} Hilton`, `ITC ${city}`, `Hyatt ${city}`, `Radisson ${city}`,
  ];

  const amenitiesSets = [
    ['wifi', 'pool', 'breakfast', 'bar'],
    ['wifi', 'breakfast'],
    ['wifi', 'pool', 'bar'],
    ['wifi', 'breakfast', 'pool'],
    ['wifi'],
    ['wifi', 'pool'],
  ];

  const hotels = hotelNames.map((name, i) => ({
    id: `HT${city}${i}${Date.now().toString().slice(-4)}`,
    name,
    city,
    stars: randomInt(3, 5),
    rating: parseFloat((randomInt(35, 50) / 10).toFixed(1)),
    reviews: randomInt(120, 2400),
    price: randomInt(1800, 15000),
    availableRooms: randomInt(1, 20),
    amenities: randomFrom(amenitiesSets),
    image: HOTEL_IMAGES[i % HOTEL_IMAGES.length],
    lat: 28.6139 + (Math.random() - 0.5) * 0.2,
    lng: 77.2090 + (Math.random() - 0.5) * 0.2,
  }));

  res.json({ success: true, data: hotels, count: hotels.length });
});

export default router;
