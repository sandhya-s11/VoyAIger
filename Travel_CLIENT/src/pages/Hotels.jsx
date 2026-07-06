import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import { liveAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaStar, FaWifi, FaCoffee, FaSwimmer, FaGlassMartini, FaSearch, FaMap, FaSpinner, FaHeart, FaRegHeart } from 'react-icons/fa';
import DestinationMap from '../components/DestinationMap';

export default function Hotels() {
  const [search, setSearch] = useState('Delhi');
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showBooking, setShowBooking] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]'));

  const toggleWishlist = (hotel) => {
    const item = { id: hotel.id, name: hotel.name, type: 'hotel', price: hotel.price, displayDetails: { Location: hotel.city, Rating: `${hotel.rating} ⭐`, Amenities: hotel.amenities?.join(', ') }, details: { name: hotel.name, city: hotel.city, roomType: 'Deluxe' } };
    const wl = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    const exists = wl.find(w => w.id === hotel.id);
    const updated = exists ? wl.filter(w => w.id !== hotel.id) : [...wl, item];
    localStorage.setItem('voyaiger_wishlist', JSON.stringify(updated));
    setWishlist(updated);
    toast.success(exists ? 'Removed from wishlist' : 'Saved to wishlist! ❤️');
  };

  const fetchLiveHotels = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const res = await liveAPI.getHotels(search);
      setHotels(res.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch live hotel data');
      setHotels([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLiveHotels();
  }, []);

  const handleBook = (hotel) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    setShowBooking({
      name: hotel.name,
      price: hotel.price,
      displayDetails: { Location: hotel.city, Rating: `${hotel.rating} ⭐ (${hotel.reviews} reviews)`, Room: 'Deluxe Room', CheckIn: '14:00', CheckOut: '12:00' },
      details: { name: hotel.name, city: hotel.city, roomType: 'Deluxe' }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">🏨 Book Hotels</h1>
          <p className="text-slate-400">Find the perfect stay for your next trip</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 mb-8 max-w-3xl mx-auto flex gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
            <input type="text" placeholder="Search by city (e.g., Delhi, Mumbai)..." className="input-glass pl-11" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchLiveHotels()} />
          </div>
          <button onClick={fetchLiveHotels} disabled={loading} className="btn-primary w-32 flex justify-center">
            {loading ? <FaSpinner className="animate-spin" /> : 'Search Live'}
          </button>
        </div>

        <div className="flex justify-between items-center mb-4">
          <p className="text-slate-400 text-sm">{hotels.length} {loading ? 'fetching' : 'live hotels'} found</p>
          <div className="flex items-center gap-4">
            {!loading && hotels.length > 0 && (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold flex items-center gap-2 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Live Rate
              </span>
            )}
            <div className="flex items-center gap-2 text-sm text-blue-400 font-medium">
              <FaMap /> Interactive Map Active
            </div>
          </div>
        </div>

        {/* Map View */}
        <div className="mb-8 w-full h-[350px]">
          <DestinationMap 
            city={search || hotels[0]?.city || 'India'} 
            places={hotels} 
            zoom={hotels.length > 0 ? 12 : 5}
          />
        </div>
        
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <FaSpinner className="text-4xl text-blue-500 animate-spin" />
            <p className="text-blue-300 font-semibold">Querying Partner Hotel APIs...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotels.map((hotel, i) => (
              <div key={hotel.id} className="card-glass p-0 overflow-hidden flex flex-col animate-fade-in-up hover-lift" style={{animationDelay:`${i*0.05}s`}}>
                <div className="relative h-48 overflow-hidden group">
                  <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-md px-2 py-1 rounded text-xs text-white font-bold flex items-center gap-1">
                    <FaStar className="text-yellow-400" /> {hotel.rating.toFixed(1)}
                  </div>
                  {hotel.availableRooms < 5 && (
                    <div className="absolute top-2 left-2 bg-red-500/80 backdrop-blur-md px-2 py-1 rounded text-xs text-white font-bold">
                      Only {hotel.availableRooms} rooms left
                    </div>
                  )}
                </div>
              
              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-white truncate pr-2">{hotel.name}</h3>
                  <div className="flex text-yellow-500 text-xs mt-1">
                    {[...Array(hotel.stars)].map((_, j) => <FaStar key={j} />)}
                  </div>
                </div>
                
                <p className="text-sm text-slate-400 flex items-center gap-1 mb-4">
                  <FaMapMarkerAlt className="text-blue-400" /> {hotel.city}
                </p>
                
                <div className="flex gap-3 text-slate-400 mb-6">
                  {hotel.amenities.includes('wifi') && <FaWifi title="Free Wi-Fi" />}
                  {hotel.amenities.includes('pool') && <FaSwimmer title="Swimming Pool" />}
                  {hotel.amenities.includes('breakfast') && <FaCoffee title="Free Breakfast" />}
                  {hotel.amenities.includes('bar') && <FaGlassMartini title="Bar" />}
                </div>
                
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-white/10">
                  <div>
                    <p className="text-xs text-slate-400">Per night</p>
                    <p className="text-xl font-bold text-emerald-400">₹{hotel.price.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleWishlist(hotel)} className={`p-2 rounded-xl transition-all ${wishlist.find(w => w.id === hotel.id) ? 'bg-red-500/20 text-red-400' : 'glass text-slate-400 hover:text-red-400'}`}>
                      {wishlist.find(w => w.id === hotel.id) ? <FaHeart /> : <FaRegHeart />}
                    </button>
                    <button onClick={() => handleBook(hotel)} className="btn-primary py-2 px-4 text-sm">Book</button>
                  </div>
                </div>
              </div>
            </div>
            ))}
          </div>
        )}
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="hotel" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
