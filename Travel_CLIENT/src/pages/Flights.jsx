import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import { liveAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaPlane, FaSpinner, FaSortAmountDown, FaSearch, FaHeart, FaRegHeart } from 'react-icons/fa';

const airlineColors = {
  'Air India': 'from-red-500 to-orange-500', 'IndiGo': 'from-blue-600 to-blue-400',
  'SpiceJet': 'from-yellow-500 to-red-500', 'Vistara': 'from-purple-600 to-purple-400',
  'GoAir': 'from-green-500 to-teal-500', 'AirAsia': 'from-red-600 to-red-400',
};

export default function Flights() {
  const [search, setSearch] = useState({ from: 'Delhi', to: 'Mumbai', date: new Date().toISOString().split('T')[0] });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showBooking, setShowBooking] = useState(null);
  const [sortBy, setSortBy] = useState('price');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]'));

  const toggleWishlist = (flight) => {
    const item = { id: flight.id, name: `${flight.airline} ${flight.flightNumber}`, type: 'flight', price: flight.price, displayDetails: { Route: `${flight.origin} → ${flight.destination}`, Time: `${flight.departureTime} - ${flight.arrivalTime}`, Duration: flight.duration }, details: { fromLocation: flight.origin, toLocation: flight.destination, name: `${flight.airline} ${flight.flightNumber}`, operator: flight.airline, type: 'economy' } };
    const wl = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    const exists = wl.find(w => w.id === flight.id);
    const updated = exists ? wl.filter(w => w.id !== flight.id) : [...wl, item];
    localStorage.setItem('voyaiger_wishlist', JSON.stringify(updated));
    setWishlist(updated);
    toast.success(exists ? 'Removed from wishlist' : 'Saved to wishlist! ❤️');
  };

  const fetchLiveFlights = async () => {
    if (!search.from || !search.to) return;
    setLoading(true);
    try {
      const res = await liveAPI.getFlights(search.from, search.to, search.date);
      setFlights(res.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch live flight data');
      setFlights([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLiveFlights();
  }, []);

  const sortedFlights = [...flights].sort((a, b) => 
    sortBy === 'price' ? a.price - b.price : a.duration.localeCompare(b.duration)
  );

  const handleBook = (flight) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    setShowBooking({
      name: `${flight.airline} ${flight.flightNumber}`,
      price: flight.price,
      displayDetails: { Route: `${flight.origin} → ${flight.destination}`, Time: `${flight.departureTime} - ${flight.arrivalTime}`, Duration: flight.duration, Status: flight.liveStatus },
      details: { fromLocation: flight.origin, toLocation: flight.destination, time: `${flight.departureTime} - ${flight.arrivalTime}`, name: `${flight.airline} ${flight.flightNumber}`, operator: flight.airline, type: 'economy' }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">✈️ Book Flights</h1>
          <p className="text-slate-400">Compare prices and book the best flights in India</p>
        </div>

        {/* Search */}
        <div className="glass-strong rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <FaPlane className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 rotate-[-45deg]" />
              <input type="text" placeholder="From (City)" className="input-glass pl-11" value={search.from} onChange={(e) => setSearch({...search, from: e.target.value})} />
            </div>
            <div className="relative">
              <FaPlane className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 rotate-45" />
              <input type="text" placeholder="To (City)" className="input-glass pl-11" value={search.to} onChange={(e) => setSearch({...search, to: e.target.value})} />
            </div>
            <input type="date" className="input-glass" value={search.date} onChange={(e) => setSearch({...search, date: e.target.value})} />
            
            <button onClick={fetchLiveFlights} disabled={loading} className="btn-primary flex items-center gap-2 justify-center">
              {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />} Search Live
            </button>

            <button onClick={() => setSortBy(sortBy === 'price' ? 'duration' : 'price')} className="btn-glass flex items-center gap-2 justify-center text-sm">
              <FaSortAmountDown /> {sortBy === 'price' ? 'Price ↑' : 'Duration ↑'}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-slate-400 text-sm">{sortedFlights.length} {loading ? 'fetching' : 'live flights'} found</p>
          {!loading && flights.length > 0 && (
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold flex items-center gap-2 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Live Pricing Active
            </span>
          )}
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <FaSpinner className="text-4xl text-blue-500 animate-spin" />
            <p className="text-blue-300 font-semibold">Querying Live GDS Systems...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedFlights.map((flight, i) => (
              <div key={flight.id} className="card-glass flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 animate-fade-in-up" style={{animationDelay:`${i*0.05}s`}}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${airlineColors[flight.airline] || 'from-gray-500 to-gray-600'} flex items-center justify-center text-white font-bold text-sm`}>
                    {flight.airline.charAt(0)}{flight.airline.split(' ')[1]?.charAt(0) || ''}
                  </div>
                  <div>
                    <p className="font-bold text-white flex items-center gap-2">
                      {flight.airline} 
                      {flight.liveStatus === 'Delayed' && <span className="text-[10px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded uppercase">Delayed</span>}
                    </p>
                    <p className="text-xs text-slate-400">{flight.flightNumber}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-center flex-1 justify-center">
                  <div>
                    <p className="text-xl font-bold text-white">{flight.departureTime}</p>
                    <p className="text-xs text-slate-400">{flight.origin}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-xs text-slate-500">{flight.duration}</p>
                    <div className="w-24 md:w-32 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 relative my-1">
                      <FaPlane className="absolute -top-[7px] right-0 text-blue-400 text-xs" />
                    </div>
                    <p className="text-xs text-emerald-400">{flight.seatsLeft} seats left</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">{flight.arrivalTime}</p>
                    <p className="text-xs text-slate-400">{flight.destination}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-2xl font-bold text-emerald-400">₹{flight.price.toLocaleString('en-IN')}</p>
                  <button onClick={() => toggleWishlist(flight)} className={`p-2.5 rounded-xl transition-all ${wishlist.find(w => w.id === flight.id) ? 'bg-red-500/20 text-red-400' : 'glass text-slate-400 hover:text-red-400'}`}>
                    {wishlist.find(w => w.id === flight.id) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  <button onClick={() => handleBook(flight)} className="btn-primary text-sm px-5 py-2.5">Book Now</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="flight" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
