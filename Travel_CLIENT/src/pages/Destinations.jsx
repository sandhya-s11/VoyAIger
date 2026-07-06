import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { destinationAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaStar, FaSearch, FaFilter, FaHeart, FaRegHeart } from 'react-icons/fa';

export default function Destinations() {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]'));

  const toggleWishlist = (e, dest) => {
    e.stopPropagation();
    const wl = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    const exists = wl.find(w => w.id === dest._id);
    const item = { id: dest._id, name: dest.name, type: 'destination', price: dest.minPrice, displayDetails: { Country: dest.country, Category: dest.category, Rating: dest.rating } };
    const updated = exists ? wl.filter(w => w.id !== dest._id) : [...wl, item];
    localStorage.setItem('voyaiger_wishlist', JSON.stringify(updated));
    setWishlist(updated);
    toast.success(exists ? 'Removed from wishlist' : 'Saved to wishlist! ❤️');
  };

  useEffect(() => {
    destinationAPI.getAll().then(res => {
      setDestinations(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = destinations.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase());
    const matchCat = category ? d.category === category : true;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      
      {/* Header Banner */}
      <div className="pt-32 pb-16 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600')] bg-cover bg-center relative">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/80 to-black/40" />
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4">Explore The World</h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10">Discover handpicked destinations crafted for unforgettable memories, optimized by VoyAIger's AI.</p>
          
          <div className="glass-white max-w-3xl mx-auto rounded-full p-2 flex border-none focus-within:ring-4 ring-blue-500/30 transition-shadow shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <FaSearch className="text-slate-400 ml-4 my-auto text-xl" />
            <input type="text" placeholder="Search by destination or country..." className="flex-1 bg-transparent border-none outline-none px-4 text-slate-800 placeholder:text-slate-500"
              value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Explore
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-10 pb-6 border-b border-white/10">
          <span className="text-slate-400 font-medium flex items-center gap-2"><FaFilter /> Filter by:</span>
          {['', 'beach', 'mountain', 'city', 'heritage', 'adventure'].map(cat => (
            <button key={cat || 'all'} onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-bold capitalize transition-all ${category === cat ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)]' : 'glass text-slate-300 hover:text-white hover:bg-white/10'}`}>
              {cat || 'All Destinations'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center p-20"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((dest, i) => (
              <div key={dest._id || dest.id} onClick={() => navigate(`/destinations/${dest._id || dest.id}`)} className="card-glass p-0 overflow-hidden group hover-lift animate-fade-in-up cursor-pointer" style={{animationDelay: `${(i % 10) * 0.05}s`}}>
                <div className="relative h-60 overflow-hidden">
                  <img src={dest.imageUrl} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                  <button onClick={(e) => toggleWishlist(e, dest)} className={`absolute top-3 right-3 p-2 rounded-full transition-all z-10 ${wishlist.find(w => w.id === (dest._id || dest.id)) ? 'bg-red-500 text-white' : 'glass text-slate-300 hover:text-red-400'}`}>
                    {wishlist.find(w => w.id === (dest._id || dest.id)) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  {dest.popular && (
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-pink-500 to-rose-500 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg shadow-pink-500/50">
                      🔥 HOT
                    </div>
                  )}
                  <div className="absolute bottom-12 left-4 glass px-3 py-1 rounded-full text-xs font-bold text-slate-200 capitalize">
                    {dest.category}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-2xl font-black text-white mb-1 drop-shadow-lg">{dest.name}</h3>
                    <p className="text-sm font-semibold text-slate-200 flex items-center gap-1 drop-shadow"><FaMapMarkerAlt className="text-blue-400" /> {dest.country}</p>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-sm text-slate-400 line-clamp-2 mb-4 h-10">{dest.description}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5 bg-white/5 inline-block px-1.5 py-0.5 rounded">Budget Est.</p>
                      <p className="text-sm font-bold text-emerald-400">₹{dest.minPrice?.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm font-bold text-yellow-400 justify-end mb-1">
                        <FaStar /> {dest.rating}
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/destinations/${dest._id || dest.id}`); }} className="text-xs text-blue-400 hover:text-blue-300 font-bold underline underline-offset-4">Explore →</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {filtered.length === 0 && !loading && (
          <div className="text-center p-20 card-glass">
            <span className="text-5xl mb-4 block">🏝️</span>
            <h3 className="text-2xl font-bold text-white mb-2">No destinations found</h3>
            <p className="text-slate-400">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>
    </div>
  );
}
