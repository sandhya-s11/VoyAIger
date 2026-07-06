import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { FaPlane, FaHotel, FaTrain, FaBus, FaTaxi, FaBox, FaBrain, FaBars, FaTimes, FaSignOutAlt, FaTachometerAlt, FaMapMarkedAlt, FaHeart, FaCalculator, FaBlog, FaBoxOpen } from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/flights', label: 'Flights', icon: <FaPlane /> },
    { to: '/hotels', label: 'Hotels', icon: <FaHotel /> },
    { to: '/trains', label: 'Trains', icon: <FaTrain /> },
    { to: '/buses', label: 'Buses', icon: <FaBus /> },
    { to: '/cabs', label: 'Cabs', icon: <FaTaxi /> },
    { to: '/packages', label: 'Packages', icon: <FaBox /> },
    { to: '/ai-planner', label: 'AI Planner', icon: <FaBrain /> },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'glass-strong shadow-2xl shadow-black/20' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16 md:h-18">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2 group" onClick={() => setMobileOpen(false)}>
            <span className="text-2xl">✈️</span>
            <span className="text-xl md:text-2xl font-bold gradient-text tracking-tight">VoyAIger</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden xl:flex flex-1 justify-center items-center gap-1 mx-4">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300">
                <span className="text-xs opacity-70">{link.icon}</span>
                {link.label}
              </Link>
            ))}
            <Link to="/destinations" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300">
              <span className="text-xs opacity-70"><FaMapMarkedAlt /></span>
              Explore
            </Link>
            <Link to="/blog" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300">
              <span className="text-xs opacity-70"><FaBlog /></span>
              Blog
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex shrink-0 items-center gap-2">
            {user && <NotificationBell />}

            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 px-3 py-2 rounded-xl glass hover:bg-white/15 transition-all duration-300">
                  <div className="w-8 h-8 shrink-0 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-white">{user.name?.split(' ')[0]}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-xl overflow-hidden animate-fade-in-up shadow-2xl">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-semibold text-white">{user.name}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                    <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                      <FaTachometerAlt className="text-blue-400" />
                      {user.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
                    </Link>
                    <Link to="/wishlist" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                      <FaHeart className="text-red-400" /> My Wishlist
                    </Link>
                    <Link to="/cost-splitter" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                      <FaCalculator className="text-emerald-400" /> Cost Splitter
                    </Link>
                    <Link to="/packing-list" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                      <FaBoxOpen className="text-orange-400" /> Packing List
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-all">
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm px-5 py-2.5">
                Login / Sign Up
              </Link>
            )}

            {/* Mobile Toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="xl:hidden text-white text-xl p-2">
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="xl:hidden glass-strong border-t border-white/10 animate-fade-in-up">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                {link.icon} {link.label}
              </Link>
            ))}
            <Link to="/destinations" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
              <FaMapMarkedAlt /> Explore Destinations
            </Link>
            <Link to="/blog" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
              <FaBlog /> Travel Blog
            </Link>
            {user && (
              <>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                  <FaHeart className="text-red-400" /> My Wishlist
                </Link>
                <Link to="/cost-splitter" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                  <FaCalculator className="text-emerald-400" /> Cost Splitter
                </Link>
                <Link to="/packing-list" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                  <FaBoxOpen className="text-orange-400" /> Packing List
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {dropdownOpen && <div className="fixed inset-0 z-[-1]" onClick={() => setDropdownOpen(false)} />}
    </nav>
  );
}
