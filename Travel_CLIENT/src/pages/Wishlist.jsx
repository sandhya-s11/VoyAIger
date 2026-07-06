import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaHeart, FaTrash, FaPlane, FaHotel, FaMapMarkerAlt, FaBalanceScale, FaTimes } from 'react-icons/fa';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [compareMode, setCompareMode] = useState(false);
  const [compareItems, setCompareItems] = useState([]);
  const [showBooking, setShowBooking] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    setWishlist(saved);
  }, []);

  const removeItem = (id) => {
    const updated = wishlist.filter(w => w.id !== id);
    setWishlist(updated);
    localStorage.setItem('voyaiger_wishlist', JSON.stringify(updated));
    toast.success('Removed from wishlist');
  };

  const toggleCompare = (item) => {
    if (compareItems.find(c => c.id === item.id)) {
      setCompareItems(compareItems.filter(c => c.id !== item.id));
    } else {
      if (compareItems.length >= 3) { toast.error('Max 3 items to compare'); return; }
      setCompareItems([...compareItems, item]);
    }
  };

  const handleBook = (item) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    setShowBooking({
      name: item.name,
      price: item.price,
      displayDetails: item.displayDetails || {},
      details: item.details || {}
    });
  };

  const typeIcon = (type) => type === 'flight' ? <FaPlane /> : type === 'hotel' ? <FaHotel /> : <FaMapMarkerAlt />;
  const typeColor = (type) => type === 'flight' ? 'from-blue-500 to-cyan-500' : type === 'hotel' ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-teal-500';

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-28">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3"><FaHeart className="text-red-400" /> My Wishlist</h1>
            <p className="text-slate-400 mt-1">{wishlist.length} saved items</p>
          </div>
          {wishlist.length > 1 && (
            <button onClick={() => { setCompareMode(!compareMode); setCompareItems([]); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${compareMode ? 'bg-purple-600 text-white' : 'btn-glass'}`}>
              <FaBalanceScale /> {compareMode ? 'Exit Compare' : 'Compare Items'}
            </button>
          )}
        </div>

        {/* Compare Panel */}
        {compareMode && compareItems.length >= 2 && (
          <div className="glass-strong rounded-2xl p-6 mb-8 animate-fade-in-up">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><FaBalanceScale className="text-purple-400" /> Side-by-Side Comparison</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {compareItems.map(item => (
                <div key={item.id} className="glass rounded-xl p-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${typeColor(item.type)} flex items-center justify-center text-white mb-3`}>
                    {typeIcon(item.type)}
                  </div>
                  <h3 className="font-bold text-white mb-2 text-sm">{item.name}</h3>
                  <p className="text-emerald-400 font-bold text-lg mb-2">₹{item.price?.toLocaleString('en-IN')}</p>
                  {item.displayDetails && Object.entries(item.displayDetails).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs py-1 border-b border-white/5">
                      <span className="text-slate-400">{k}</span>
                      <span className="text-white font-medium">{v}</span>
                    </div>
                  ))}
                  <button onClick={() => handleBook(item)} className="w-full btn-primary text-xs py-2 mt-3">Book Now</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {wishlist.length === 0 ? (
          <div className="card-glass text-center py-20">
            <FaHeart className="text-5xl text-slate-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Your wishlist is empty</h3>
            <p className="text-slate-400 mb-6">Save flights, hotels and destinations you love</p>
            <button onClick={() => navigate('/flights')} className="btn-primary">Browse Flights</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item, i) => (
              <div key={item.id} className={`card-glass p-5 animate-fade-in-up relative ${compareMode && compareItems.find(c => c.id === item.id) ? 'ring-2 ring-purple-500' : ''}`}
                style={{ animationDelay: `${i * 0.05}s` }}>
                {compareMode && (
                  <button onClick={() => toggleCompare(item)}
                    className={`absolute top-3 right-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${compareItems.find(c => c.id === item.id) ? 'bg-purple-500 border-purple-500 text-white' : 'border-slate-500'}`}>
                    {compareItems.find(c => c.id === item.id) && '✓'}
                  </button>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${typeColor(item.type)} flex items-center justify-center text-white text-lg`}>
                    {typeIcon(item.type)}
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wider">{item.type}</span>
                    <h3 className="font-bold text-white">{item.name}</h3>
                  </div>
                </div>
                {item.displayDetails && Object.entries(item.displayDetails).slice(0, 3).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm py-1.5 border-b border-white/5">
                    <span className="text-slate-400">{k}</span>
                    <span className="text-white font-medium">{v}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center mt-4 pt-3">
                  <p className="text-xl font-bold text-emerald-400">₹{item.price?.toLocaleString('en-IN')}</p>
                  <div className="flex gap-2">
                    <button onClick={() => removeItem(item.id)} className="p-2 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"><FaTrash /></button>
                    <button onClick={() => handleBook(item)} className="btn-primary text-sm px-4 py-2">Book</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType={showBooking.type || 'flight'} onClose={() => setShowBooking(null)} />}
    </div>
  );
}
