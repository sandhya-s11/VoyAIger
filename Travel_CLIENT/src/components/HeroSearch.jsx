import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaRupeeSign, FaUsers } from 'react-icons/fa';

export default function HeroSearch() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ destination: '', date: '', budget: '', travelType: 'Solo' });

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/ai-planner', { state: formData });
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 gradient-hero">
        <div className="absolute top-20 left-10 text-6xl md:text-8xl opacity-10 animate-float" style={{animationDelay: '0s'}}>✈️</div>
        <div className="absolute top-40 right-20 text-5xl md:text-7xl opacity-10 animate-float" style={{animationDelay: '1s'}}>🏝️</div>
        <div className="absolute bottom-40 left-1/4 text-5xl md:text-7xl opacity-10 animate-float" style={{animationDelay: '2s'}}>🗺️</div>
        <div className="absolute bottom-20 right-1/3 text-4xl md:text-6xl opacity-10 animate-float" style={{animationDelay: '3s'}}>🌍</div>
        <div className="absolute top-1/3 left-1/2 text-4xl md:text-6xl opacity-10 animate-float" style={{animationDelay: '4s'}}>🏔️</div>

        {/* Gradient Orbs */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-blue-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 w-full">
        {/* Hero Text */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-blue-300 mb-6 animate-fade-in-up">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            AI-Powered Travel Planning
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-white mb-6 leading-tight animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            Discover Your Next
            <br />
            <span className="gradient-text">Adventure</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Plan perfect trips with AI recommendations. Book flights, hotels, and experiences — all in one place.
          </p>
        </div>

        {/* Search Card */}
        <div className="glass-strong rounded-2xl md:rounded-3xl p-6 md:p-8 max-w-4xl mx-auto animate-fade-in-up hover-glow" style={{animationDelay: '0.3s'}}>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative lg:col-span-1">
              <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
              <input type="text" placeholder="Where to?" className="input-glass pl-11"
                value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} />
            </div>
            <div className="relative">
              <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
              <input type="date" className="input-glass pl-11"
                value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
            </div>
            <div className="relative">
              <FaRupeeSign className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
              <input type="number" placeholder="Budget (₹)" className="input-glass pl-11"
                value={formData.budget} onChange={(e) => setFormData({...formData, budget: e.target.value})} />
            </div>
            <div className="relative">
              <FaUsers className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
              <select className="input-glass pl-11 appearance-none"
                value={formData.travelType} onChange={(e) => setFormData({...formData, travelType: e.target.value})}>
                <option value="Solo">Solo</option>
                <option value="Couple">Couple</option>
                <option value="Family">Family</option>
                <option value="Friends">Friends</option>
              </select>
            </div>
            <button type="submit" className="btn-primary flex items-center justify-center gap-2 text-base">
              <FaSearch /> Explore
            </button>
          </form>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mt-12 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
          {[
            { label: 'Destinations', value: '500+' },
            { label: 'Happy Travelers', value: '50K+' },
            { label: 'Hotels & Stays', value: '10K+' },
            { label: 'Trip Plans', value: '25K+' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
