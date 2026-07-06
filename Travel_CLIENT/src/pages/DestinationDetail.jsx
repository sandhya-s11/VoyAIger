import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { destinationAPI, reviewAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaStar, FaHeart, FaRegHeart, FaBrain, FaCalendarAlt, FaThermometerHalf, FaUsers } from 'react-icons/fa';

const THINGS_TO_DO = {
  beach: ['Surfing & Water Sports', 'Sunset Cruise', 'Beach Volleyball', 'Snorkeling', 'Seafood Dining'],
  mountain: ['Trekking & Hiking', 'Camping', 'Rock Climbing', 'Wildlife Safari', 'Paragliding'],
  city: ['City Walking Tour', 'Museum Visits', 'Street Food Tour', 'Shopping', 'Nightlife'],
  heritage: ['Monument Tours', 'Archaeological Sites', 'Cultural Shows', 'Local Cuisine', 'Photography'],
  adventure: ['Bungee Jumping', 'White Water Rafting', 'Zip-lining', 'Skydiving', 'ATV Rides'],
};

const BEST_MONTHS = {
  beach: 'October – March', mountain: 'April – June', city: 'Year Round',
  heritage: 'November – February', adventure: 'September – May',
};

export default function DestinationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dest, setDest] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    destinationAPI.getById(id).then(res => {
      setDest(res.data);
      return reviewAPI.getByTarget(res.data.name);
    }).then(res => {
      setReviews(res.data?.data || res.data || []);
    }).catch(() => {}).finally(() => setLoading(false));

    const wl = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    setWishlisted(wl.some(w => w.id === id));
  }, [id]);

  const toggleWishlist = () => {
    const wl = JSON.parse(localStorage.getItem('voyaiger_wishlist') || '[]');
    if (wishlisted) {
      const updated = wl.filter(w => w.id !== id);
      localStorage.setItem('voyaiger_wishlist', JSON.stringify(updated));
      setWishlisted(false); toast.success('Removed from wishlist');
    } else {
      wl.push({ id, name: dest.name, type: 'destination', price: dest.minPrice, displayDetails: { Country: dest.country, Category: dest.category, Rating: dest.rating } });
      localStorage.setItem('voyaiger_wishlist', JSON.stringify(wl));
      setWishlisted(true); toast.success('Added to wishlist!');
    }
  };

  const submitReview = async () => {
    if (!user) { toast.error('Please login to review'); return; }
    if (!reviewForm.comment.trim()) { toast.error('Please write a comment'); return; }
    setSubmitting(true);
    try {
      await reviewAPI.create({ user: { id: user.id }, targetType: 'destination', targetName: dest.name, rating: reviewForm.rating, comment: reviewForm.comment });
      toast.success('Review submitted!');
      setReviews([...reviews, { user: { name: user.name }, rating: reviewForm.rating, comment: reviewForm.comment, createdAt: new Date().toISOString() }]);
      setReviewForm({ rating: 5, comment: '' });
    } catch { toast.error('Failed to submit review'); }
    setSubmitting(false);
  };

  if (loading) return <div className="min-h-screen gradient-dark flex items-center justify-center"><div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!dest) return <div className="min-h-screen gradient-dark flex items-center justify-center text-white"><h2>Destination not found</h2></div>;

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : dest.rating;

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      {/* Hero */}
      <div className="relative h-[50vh] overflow-hidden">
        <img src={dest.imageUrl} alt={dest.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/50 to-transparent" />
        <div className="absolute bottom-8 left-0 right-0 max-w-6xl mx-auto px-4 flex justify-between items-end">
          <div>
            <span className="glass px-3 py-1 rounded-full text-xs font-bold text-slate-200 capitalize mb-3 inline-block">{dest.category}</span>
            <h1 className="text-4xl md:text-5xl font-black text-white">{dest.name}</h1>
            <p className="text-slate-300 flex items-center gap-2 mt-2"><FaMapMarkerAlt className="text-blue-400" /> {dest.country}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={toggleWishlist} className={`p-3 rounded-xl transition-all ${wishlisted ? 'bg-red-500 text-white' : 'glass text-slate-300 hover:text-red-400'}`}>
              {wishlisted ? <FaHeart /> : <FaRegHeart />}
            </button>
            <button onClick={() => navigate(`/ai-planner`)} className="btn-primary flex items-center gap-2 px-5">
              <FaBrain /> Plan Trip
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left */}
        <div className="lg:col-span-2 space-y-6">
          {/* About */}
          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-3">About {dest.name}</h2>
            <p className="text-slate-300 leading-relaxed">{dest.description}</p>
          </div>

          {/* Things To Do */}
          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Things To Do</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(THINGS_TO_DO[dest.category] || THINGS_TO_DO.city).map((thing, i) => (
                <div key={i} className="glass rounded-xl p-3 flex items-center gap-3">
                  <span className="text-xl">{['🏄', '🥾', '🍽️', '📸', '🎭'][i % 5]}</span>
                  <span className="text-slate-300 text-sm font-medium">{thing}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="glass-strong rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Reviews</h2>
              <div className="flex items-center gap-2">
                <FaStar className="text-yellow-400" />
                <span className="text-white font-bold">{avgRating}</span>
                <span className="text-slate-400 text-sm">({reviews.length} reviews)</span>
              </div>
            </div>

            {user && (
              <div className="glass rounded-xl p-4 mb-6">
                <p className="text-sm font-semibold text-white mb-3">Write a Review</p>
                <div className="flex gap-1 mb-3">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} onClick={() => setReviewForm({...reviewForm, rating: s})}
                      className={`text-2xl transition-colors ${s <= reviewForm.rating ? 'text-yellow-400' : 'text-slate-600'}`}>★</button>
                  ))}
                </div>
                <textarea placeholder="Share your experience..." rows={3} className="input-glass resize-none mb-3"
                  value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})} />
                <button onClick={submitReview} disabled={submitting} className="btn-primary text-sm px-5 py-2">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-slate-400 text-center py-6">No reviews yet. Be the first!</p>
              ) : reviews.map((r, i) => (
                <div key={i} className="glass rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                        {r.user?.name?.charAt(0)}
                      </div>
                      <span className="font-semibold text-white text-sm">{r.user?.name}</span>
                    </div>
                    <div className="flex gap-0.5">{[...Array(r.rating)].map((_, j) => <FaStar key={j} className="text-yellow-400 text-xs" />)}</div>
                  </div>
                  <p className="text-slate-300 text-sm">{r.comment}</p>
                  <p className="text-slate-500 text-xs mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4">Quick Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FaCalendarAlt className="text-blue-400 text-lg" />
                <div><p className="text-xs text-slate-400">Best Time to Visit</p><p className="text-white font-semibold text-sm">{BEST_MONTHS[dest.category] || 'Year Round'}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <FaThermometerHalf className="text-orange-400 text-lg" />
                <div><p className="text-xs text-slate-400">Avg Temperature</p><p className="text-white font-semibold text-sm">22°C – 35°C</p></div>
              </div>
              <div className="flex items-center gap-3">
                <FaUsers className="text-purple-400 text-lg" />
                <div><p className="text-xs text-slate-400">Best For</p><p className="text-white font-semibold text-sm capitalize">{dest.category} lovers</p></div>
              </div>
              <div className="flex items-center gap-3">
                <FaStar className="text-yellow-400 text-lg" />
                <div><p className="text-xs text-slate-400">Rating</p><p className="text-white font-semibold text-sm">{avgRating} / 5</p></div>
              </div>
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-6">
            <h3 className="font-bold text-white mb-2">Budget Estimate</h3>
            <p className="text-3xl font-black text-emerald-400 mb-1">₹{dest.minPrice?.toLocaleString('en-IN')}</p>
            <p className="text-slate-400 text-sm">Starting per person</p>
            <button onClick={() => navigate('/ai-planner')} className="w-full btn-primary mt-4 flex items-center justify-center gap-2">
              <FaBrain /> Plan with AI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
