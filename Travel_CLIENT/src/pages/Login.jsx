import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaUser, FaEye, FaEyeSlash, FaPlane, FaHotel, FaMapMarkerAlt, FaCheckCircle } from 'react-icons/fa';

const BG_IMAGES = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
  'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
];

const PERKS = [
  { icon: <FaPlane />, text: 'Book flights at best prices' },
  { icon: <FaHotel />, text: 'Discover top-rated hotels' },
  { icon: <FaMapMarkerAlt />, text: 'Explore 100+ destinations' },
  { icon: <FaCheckCircle />, text: 'AI-powered trip planning' },
];

export default function Login() {
  const [isLogin, setIsLogin] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setBgIndex(i => (i + 1) % BG_IMAGES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && formData.name.trim().length < 2) {
      toast.error('Please enter your full name'); return;
    }
    if (!formData.email || !formData.password) {
      toast.error('Please fill all fields'); return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        const userData = await login(formData.email, formData.password);
        toast.success(`Welcome back, ${userData.name}! 🎉`);
        setTimeout(() => navigate(userData.role === 'admin' ? '/admin' : '/dashboard'), 400);
      } else {
        await register(formData.name, formData.email, formData.password);
        toast.success('Account created! Please sign in.');
        setIsLogin(true);
        setFormData({ name: '', email: formData.email, password: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel: Image Slideshow ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {BG_IMAGES.map((src, i) => (
          <div key={i} className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: i === bgIndex ? 1 : 0 }}>
            <img src={src} alt="" className="w-full h-full object-cover" />
          </div>
        ))}
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-900/70 to-purple-900/80" />

        {/* Content over image */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <span className="text-3xl">✈️</span>
            <span className="text-2xl font-black text-white tracking-tight">VoyAIger</span>
          </Link>

          {/* Center text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white/80 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              AI-Powered Travel Platform
            </div>
            <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-4">
              Your Dream Trip<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">
                Starts Here
              </span>
            </h2>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">
              Plan, book, and explore with AI-powered recommendations tailored just for you.
            </p>

            {/* Perks */}
            <div className="mt-8 space-y-3">
              {PERKS.map((p, i) => (
                <div key={i} className="flex items-center gap-3 text-white/80">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-blue-300 text-sm">
                    {p.icon}
                  </div>
                  <span className="text-sm font-medium">{p.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Slide dots */}
          <div className="flex gap-2">
            {BG_IMAGES.map((_, i) => (
              <button key={i} onClick={() => setBgIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === bgIndex ? 'w-8 bg-white' : 'w-2 bg-white/30'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#0f172a] relative overflow-hidden px-6 py-12">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <span className="text-2xl">✈️</span>
            <span className="text-xl font-black gradient-text">VoyAIger</span>
          </Link>

          {/* Tab switcher */}
          <div className="flex bg-white/5 rounded-2xl p-1 mb-8 border border-white/10">
            <button onClick={() => { setIsLogin(true); setFormData({ name: '', email: '', password: '' }); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${isLogin ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              Sign In
            </button>
            <button onClick={() => { setIsLogin(false); setFormData({ name: '', email: '', password: '' }); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${!isLogin ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              Create Account
            </button>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">
              {isLogin ? 'Welcome back 👋' : 'Join VoyAIger 🌍'}
            </h1>
            <p className="text-slate-400 text-sm">
              {isLogin
                ? 'Sign in to access your bookings, trips & more'
                : 'Create your free account and start exploring'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input type="text" placeholder="e.g. Rahul Sharma" className="input-glass pl-11"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="email" placeholder="you@example.com" className="input-glass pl-11"
                  value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type={showPw ? 'text' : 'password'} placeholder={isLogin ? 'Your password' : 'Min. 6 characters'}
                  className="input-glass pl-11 pr-12"
                  value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                  {showPw ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-primary py-4 text-base font-bold mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                isLogin ? 'Sign In →' : 'Create Account →'
              )}
            </button>
          </form>

          {/* Demo credentials */}
          {isLogin && (
            <div className="mt-5 p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5">
              <p className="text-xs text-slate-400 text-center mb-2 font-semibold uppercase tracking-wider">Demo Credentials</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <button onClick={() => setFormData({ name: '', email: 'admin@voyaiger.com', password: 'admin123' })}
                  className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1.5 rounded-lg font-medium hover:bg-purple-500/30 transition-colors">
                  👑 Admin
                </button>
                <button onClick={() => setFormData({ name: '', email: 'user@voyaiger.com', password: 'user123' })}
                  className="text-xs bg-blue-500/20 text-blue-300 px-3 py-1.5 rounded-lg font-medium hover:bg-blue-500/30 transition-colors">
                  👤 User
                </button>
              </div>
            </div>
          )}

          {/* Switch mode */}
          <p className="text-center mt-6 text-sm text-slate-400">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={switchMode} className="ml-2 text-blue-400 font-bold hover:text-blue-300 transition-colors">
              {isLogin ? 'Sign Up Free' : 'Sign In'}
            </button>
          </p>

          {/* Back to home */}
          <div className="text-center mt-4">
            <Link to="/" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
