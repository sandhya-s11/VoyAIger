import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { tripAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaRegClock, FaUsers, FaRupeeSign, FaMagic, FaSpinner, FaGlobeAmericas, FaRobot, FaPlane, FaHotel, FaMapSigns, FaClipboardList, FaUtensils } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import WeatherWidget from '../components/WeatherWidget';

export default function AIPlanner() {
  const [formData, setFormData] = useState({ destination: '', days: 3, budget: 15000, travelType: 'Couple', travelers: 2 });
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to use AI Planner'); navigate('/login'); return; }
    if (!formData.destination || !formData.days || !formData.budget) {
      toast.error('Please fill all fields'); return;
    }

    setLoading(true);
    setItinerary(null);
    try {
      const res = await tripAPI.generate({
        userId: user.id,
        destination: formData.destination,
        days: parseInt(formData.days),
        budget: parseFloat(formData.budget),
        travelType: formData.travelType,
        travelers: parseInt(formData.travelers)
      });
      // Add slight delay for dramatic AI effect
      setTimeout(() => {
        const tripData = res.data.data;
        
        // Generate AI Budget Breakdown Heuristic
        const total = tripData.budget;
        const flightShare = tripData.travelType === 'Solo' ? 0.30 : 0.35;
        const hotelShare = tripData.travelType === 'Family' ? 0.40 : 0.35;
        const foodShare = 0.15;
        const actShare = 1 - (flightShare + hotelShare + foodShare);

        tripData.budgetBreakdown = [
          { name: 'Flights/Transport', value: Math.round(total * flightShare), color: '#3b82f6', icon: <FaPlane /> },
          { name: 'Hotel/Stay', value: Math.round(total * hotelShare), color: '#f59e0b', icon: <FaHotel /> },
          { name: 'Food & Dining', value: Math.round(total * foodShare), color: '#ef4444', icon: <FaUtensils /> },
          { name: 'Activities', value: Math.round(total * actShare), color: '#a855f7', icon: <FaMapSigns /> }
        ];

        setItinerary(tripData);
        toast.success('Your perfect trip is ready! 🌟');
        setLoading(false);
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate trip');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      
      {/* Header Banner */}
      <div className="pt-24 pb-12 bg-gradient-to-r from-indigo-900/50 via-purple-900/50 to-pink-900/50 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-10 text-9xl opacity-5">🧠</div>
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-purple-300 mb-6 uppercase tracking-wider">
            <FaMagic /> Smart Itinerary Generator
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Plan Your Dream Trip in Seconds</h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">Tell us where you want to go and your budget. Our AI will craft the perfect day-by-day itinerary tailored just for you.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column — Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-strong rounded-3xl p-6 lg:p-8 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              Trip Details
            </h2>
            
            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Where to?</label>
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
                  <input type="text" placeholder="e.g. Goa, Paris, Bali" className="input-glass pl-11"
                    value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Duration</label>
                  <div className="relative">
                    <FaRegClock className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400" />
                    <input type="number" min="1" max="14" placeholder="Days" className="input-glass pl-11"
                      value={formData.days} onChange={(e) => setFormData({...formData, days: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Travelers</label>
                  <div className="relative">
                    <FaUsers className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" />
                    <input type="number" min="1" max="10" className="input-glass pl-11"
                      value={formData.travelers} onChange={(e) => setFormData({...formData, travelers: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Total Budget (₹)</label>
                <div className="relative">
                  <FaRupeeSign className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                  <input type="number" step="1000" placeholder="e.g. 50000" className="input-glass pl-11"
                    value={formData.budget} onChange={(e) => setFormData({...formData, budget: e.target.value})} />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-2">
                  <span>₹{Math.round(formData.budget / formData.travelers).toLocaleString('en-IN')} per person</span>
                  <span>Avg: ₹{Math.round(formData.budget / formData.days).toLocaleString('en-IN')}/day</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Travel Style</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Solo', 'Couple', 'Family', 'Friends'].map(type => (
                    <button key={type} type="button" 
                      onClick={() => setFormData({...formData, travelType: type})}
                      className={`py-2 px-3 rounded-xl border text-sm flex justify-center items-center gap-2 transition-all ${formData.travelType === type ? 'bg-blue-600/20 border-blue-500 text-blue-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              
              <button type="submit" disabled={loading} className="w-full btn-primary py-4 text-lg font-bold mt-4 flex justify-center items-center gap-2 relative overflow-hidden group">
                <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-56 group-hover:h-56 opacity-10"></span>
                {loading ? <><FaSpinner className="animate-spin" /> Analyzing data...</> : <><FaMagic /> Build My Itinerary</>}
              </button>
            </form>
          </div>

          <div className="card-glass p-6">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2"><FaGlobeAmericas /> Popular Ideas</h3>
            <div className="flex flex-wrap gap-2">
              {['Goa', 'Manali', 'Kerala', 'Dubai', 'Paris', 'Bali'].map(dest => (
                <button key={dest} onClick={() => setFormData({...formData, destination: dest})} className="glass text-xs text-slate-300 px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-colors">
                  {dest}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <WeatherWidget defaultCity={formData.destination || 'Kerala'} />
          </div>
        </div>

        {/* Right Column — Results */}
        <div className="lg:col-span-8 min-h-[500px]">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center p-10 animate-pulse text-center space-y-6 card-glass">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-4 border-slate-700 animate-spin flex items-center justify-center border-t-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
                <FaRobot className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl text-purple-400" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Generating AI Itinerary</h3>
                <p className="text-slate-400">Analyzing routes, hotels, and experiences for {formData.destination}...</p>
                <div className="mt-6 flex justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{animationDelay:'0s'}}></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{animationDelay:'0.1s'}}></span>
                  <span className="w-2 h-2 rounded-full bg-pink-500 animate-bounce" style={{animationDelay:'0.2s'}}></span>
                </div>
              </div>
            </div>
          ) : itinerary ? (
            <div className="space-y-6 animate-fade-in-up">
              {/* Summary Card */}
              <div className="glass-strong rounded-3xl p-6 lg:p-8 bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 shadow-xl shadow-indigo-900/20">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-6 pb-6 border-b border-white/10">
                  <div>
                    <h2 className="text-3xl font-black text-white mb-1">{itinerary.destination}</h2>
                    <p className="text-indigo-300 font-medium">✨ AI Generated Itinerary for {itinerary.travelType}</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center px-4 py-2 rounded-xl glass bg-slate-800/50">
                      <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Duration</p>
                      <p className="text-xl font-bold text-white">{itinerary.days} Days</p>
                    </div>
                    <div className="text-center px-4 py-2 rounded-xl glass bg-slate-800/50">
                      <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Budget</p>
                      <p className="text-xl font-bold text-emerald-400">₹{itinerary.budget.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                {/* AI Budget Chart */}
                <div className="mt-10 p-6 glass rounded-2xl border border-white/5">
                  <h3 className="text-xl font-bold text-white mb-6 text-center">AI Budget Distribution</h3>
                  <div className="h-64 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={itinerary.budgetBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {itinerary.budgetBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                          contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {itinerary.budgetBreakdown.map((item, idx) => (
                      <div key={idx} className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <span style={{color: item.color}}>{item.icon}</span>
                          <span className="text-xs text-slate-400 font-medium">{item.name}</span>
                        </div>
                        <p className="text-lg font-bold text-white tracking-tight">₹{item.value.toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="glass-strong rounded-3xl p-6 lg:p-8">
                <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                  <FaClipboardList className="text-blue-400" /> Day-by-Day Plan
                </h3>
                
                <div className="relative border-l-2 border-slate-700 ml-4 space-y-12">
                  {itinerary.itinerary.map((item, i) => (
                    <div key={i} className="relative pl-8 animate-fade-in-up" style={{animationDelay: `${i*0.1}s`}}>
                      <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full gradient-primary flex items-center justify-center border-4 border-slate-900 text-white font-bold text-xs shadow-lg shadow-purple-900/50">
                        {i + 1}
                      </div>
                      <div className="glass rounded-2xl p-5 hover-lift transition-transform">
                        <h4 className="text-lg font-bold text-white mb-3 text-blue-300">{item.day}</h4>
                        <div className="space-y-3">
                          {(item.activities || item.activity || '').split(' | ').map((act, j) => (
                            <div key={j} className="flex gap-4 text-slate-300 items-start">
                              <span className="text-lg w-6 shrink-0 text-center">{['🌅', '☀️', '🌆', '🌙'][j % 4]}</span>
                              <p className="pt-0.5">{act}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-12 text-center pt-8 border-t border-white/10">
                  <p className="text-slate-400 mb-4">You can access this itinerary anytime from your dashboard.</p>
                  <button onClick={() => navigate('/dashboard')} className="btn-primary">Go to Dashboard</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-10 text-center card-glass">
              <div className="w-24 h-24 mb-6 rounded-full glass flex items-center justify-center">
                <FaMagic className="text-4xl text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Ready to explore?</h3>
              <p className="text-slate-400 max-w-md">Fill out your preferences on the left and let our AI create a magical journey tailored perfectly to your constraints.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
