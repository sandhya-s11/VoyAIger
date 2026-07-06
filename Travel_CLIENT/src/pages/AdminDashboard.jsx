import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaUsers, FaSuitcaseRolling, FaRupeeSign, FaBrain, FaStar, FaMapMarkedAlt, FaTrash, FaCheckCircle, FaTimesCircle, FaChartLine, FaCommentAlt } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [data, setData] = useState({ users: [], bookings: [], trips: [], destinations: [], reviews: [] });
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  // Quick mock data for charts since we don't have time-series data yet
  const revenueData = [
    { name: 'Jan', revenue: 45000 }, { name: 'Feb', revenue: 52000 },
    { name: 'Mar', revenue: 38000 }, { name: 'Apr', revenue: 65000 },
    { name: 'May', revenue: 85000 }, { name: 'Jun', revenue: 112000 },
  ];

  const bookingData = [
    { name: 'Jan', bookings: 12 }, { name: 'Feb', bookings: 19 },
    { name: 'Mar', bookings: 15 }, { name: 'Apr', bookings: 25 },
    { name: 'May', bookings: 32 }, { name: 'Jun', bookings: 45 },
  ];

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const [statsRes, usersRes, bookingsRes, tripsRes, destRes, reviewsRes] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getUsers(),
          adminAPI.getBookings(),
          adminAPI.getTrips(),
          adminAPI.getDestinations(),
          adminAPI.getReviews(),
        ]);
        setStats(statsRes.data);
        setData({
          users: usersRes.data,
          bookings: bookingsRes.data,
          trips: tripsRes.data,
          destinations: destRes.data,
          reviews: reviewsRes.data,
        });
      } catch (err) {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type.slice(0, -1)}?`)) return;
    try {
      if (type === 'users') await adminAPI.deleteUser(id);
      if (type === 'reviews') await adminAPI.deleteReview(id);
      setData(prev => ({ ...prev, [type]: prev[type].filter(item => item.id !== id) }));
      toast.success(`${type.slice(0, -1)} deleted successfully`);
      
      // Update stats manually
      setStats(prev => ({ ...prev, [`total${type.charAt(0).toUpperCase() + type.slice(1)}`]: prev[`total${type.charAt(0).toUpperCase() + type.slice(1)}`] - 1 }));
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  if (loading) return <div className="min-h-screen gradient-dark flex items-center justify-center"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen gradient-dark flex flex-col md:flex-row">
      
      {/* Sidebar */}
      <div className="w-full md:w-64 glass-strong min-h-screen fixed z-20 overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-10">
            <span className="text-2xl text-emerald-400">✈️</span>
            <span className="text-xl font-black text-white tracking-wider">ADMIN</span>
          </div>

          <div className="flex items-center gap-3 mb-8 glass p-3 rounded-xl">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center font-bold text-white shadow-lg">A</div>
            <div>
              <p className="text-sm font-bold text-white">Super Admin</p>
              <p className="text-xs text-emerald-400">Online</p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { id: 'overview', icon: <FaChartLine />, label: 'Dashboard' },
              { id: 'users', icon: <FaUsers />, label: 'Manage Users', count: data.users.length },
              { id: 'bookings', icon: <FaSuitcaseRolling />, label: 'Bookings', count: data.bookings.length },
              { id: 'trips', icon: <FaBrain />, label: 'AI Trips', count: data.trips.length },
              { id: 'destinations', icon: <FaMapMarkedAlt />, label: 'Destinations', count: data.destinations.length },
              { id: 'reviews', icon: <FaCommentAlt />, label: 'Reviews', count: data.reviews.length },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${activeTab === tab.id ? 'bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20 text-sm' : 'text-slate-400 hover:bg-white/5 hover:text-white text-sm'}`}>
                <div className="flex items-center gap-3">{tab.icon} <span>{tab.label}</span></div>
                {tab.count !== undefined && <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-800'}`}>{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-white/10">
            <button onClick={() => navigate('/')} className="w-full btn-glass text-sm flex justify-center items-center gap-2 py-2">
              Back to Site
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 min-h-screen overflow-x-hidden">
        
        {/* Mobile Header (Navbar replacement for admin) */}
        <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-strong z-10 px-4 flex items-center justify-between">
          <span className="font-black text-white ml-20">Admin Panel</span>
        </div>

        {activeTab === 'overview' && (
          <div className="animate-fade-in-up">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-white mb-2">Platform Overview</h1>
              <p className="text-slate-400">Monitor VoyAIger performance and statistics</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { title: 'Total Users', value: stats.totalUsers, icon: <FaUsers />, color: 'blue' },
                { title: 'Total Bookings', value: stats.totalBookings, icon: <FaSuitcaseRolling />, color: 'purple' },
                { title: 'Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: <FaRupeeSign />, color: 'emerald' },
                { title: 'AI Trips Gen.', value: stats.totalTrips, icon: <FaBrain />, color: 'pink' },
              ].map((stat, i) => (
                <div key={i} className="card-glass relative overflow-hidden group hover:scale-105 transition-transform duration-300 border-none shadow-xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-t border-white/5">
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-${stat.color}-500/10 rounded-full blur-3xl`} />
                  <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-500/20 text-${stat.color}-400 flex items-center justify-center text-xl mb-4`}>
                    {stat.icon}
                  </div>
                  <h3 className="text-slate-400 text-sm font-medium mb-1">{stat.title}</h3>
                  <p className="text-3xl font-black text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="card-glass p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><div className="w-2 h-6 bg-emerald-500 rounded-full" /> Revenue Growth</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <YAxis stroke="#94a3b8" tickFormatter={(val) => `₹${val/1000}k`} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '10px', color: '#fff'}} itemStyle={{color: '#10b981'}} />
                      <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} dot={{fill: '#10b981', strokeWidth: 2, r: 6}} activeDot={{r: 8}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-glass p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><div className="w-2 h-6 bg-blue-500 rounded-full" /> Booking Volume</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} />
                      <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '10px'}} cursor={{fill: '#334155', opacity: 0.4}} />
                      <Bar dataKey="bookings" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recent Activity List preview */}
            <div className="card-glass p-0 overflow-hidden">
              <div className="p-5 border-b border-white/10 bg-white/5 flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">Latest Registration</h3>
                <button onClick={() => setActiveTab('users')} className="text-sm text-blue-400 hover:text-blue-300">View All Users</button>
              </div>
              <div className="p-0">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0f172a] text-slate-400 text-xs uppercase tracking-wider">
                      <th className="p-4 font-semibold">User</th>
                      <th className="p-4 font-semibold">Email</th>
                      <th className="p-4 font-semibold">Role</th>
                      <th className="p-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.users.slice(0, 5).map(u => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">{u.name.charAt(0)}</div>
                            <span className="font-semibold text-white text-sm">{u.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-slate-300">{u.email}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>{u.role}</span></td>
                        <td className="p-4 text-right">
                          <button onClick={() => handleDelete('users', u.id)} disabled={u.role === 'admin'} className="text-red-400 hover:text-red-300 p-2 disabled:opacity-20 transition-colors"><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Similar table views for Users, Bookings, Trips */}
        {['users', 'bookings', 'trips', 'destinations', 'reviews'].includes(activeTab) && (
          <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold text-white mb-6 capitalize px-2">Manage {activeTab}</h2>
            <div className="card-glass p-0 overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-black/20 text-slate-400 text-xs uppercase tracking-wider border-b border-white/10">
                    <th className="p-5 font-semibold">ID</th>
                    {activeTab === 'users' && <><th className="p-5 font-semibold">Name</th><th className="p-5 font-semibold">Email</th><th className="p-5 font-semibold">Role</th></>}
                    {activeTab === 'bookings' && <><th className="p-5 font-semibold">Booking ID</th><th className="p-5 font-semibold">Type</th><th className="p-5 font-semibold">Amount</th><th className="p-5 font-semibold">Status</th></>}
                    {activeTab === 'trips' && <><th className="p-5 font-semibold">Destination</th><th className="p-5 font-semibold">Days / Budget</th><th className="p-5 font-semibold">User ID</th></>}
                    {activeTab === 'destinations' && <><th className="p-5 font-semibold">Name</th><th className="p-5 font-semibold">Country</th><th className="p-5 font-semibold">Pop / Cat</th></>}
                    {activeTab === 'reviews' && <><th className="p-5 font-semibold">Target</th><th className="p-5 font-semibold">User</th><th className="p-5 font-semibold">Rating</th><th className="p-5 font-semibold">Comment</th></>}
                    <th className="p-5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data[activeTab].map(item => (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-5 text-sm text-slate-400">#{item.id}</td>
                      
                      {activeTab === 'users' && (
                        <><td className="p-5 font-semibold text-white">{item.name}</td><td className="p-5 text-sm text-slate-300">{item.email}</td><td className="p-5 text-xs text-blue-400 font-bold">{item.role.toUpperCase()}</td></>
                      )}
                      
                      {activeTab === 'bookings' && (
                        <><td className="p-5 font-semibold text-white">{item.bookingId}</td><td className="p-5 text-sm text-indigo-300 font-bold uppercase">{item.bookingType}</td><td className="p-5 text-sm text-emerald-400 font-bold">₹{item.amount?.toLocaleString('en-IN')}</td>
                        <td className="p-5">
                          <span className={`flex items-center gap-1 text-xs font-bold ${item.status === 'confirmed' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {item.status === 'confirmed' ? <FaCheckCircle /> : <FaTimesCircle />} {item.status.toUpperCase()}
                          </span>
                        </td></>
                      )}

                      {activeTab === 'trips' && (
                        <><td className="p-5 font-semibold text-white">{item.destination}</td><td className="p-5 text-sm text-slate-300">{item.days} Days / ₹{item.budget?.toLocaleString('en-IN')}</td><td className="p-5 text-sm text-slate-400">#{item.user?.id}</td></>
                      )}

                      {activeTab === 'destinations' && (
                        <><td className="p-5 font-semibold text-white">{item.name}</td><td className="p-5 text-sm text-slate-300">{item.country}</td><td className="p-5 text-xs text-purple-400 font-bold">{item.popular ? 'POPULAR' : ''} / {item.category}</td></>
                      )}
                      {activeTab === 'reviews' && (
                        <><td className="p-5 font-semibold text-white">{item.targetName} <span className="text-xs text-slate-500">({item.targetType})</span></td><td className="p-5 text-sm text-slate-300">{item.user?.name}</td><td className="p-5"><span className="text-yellow-400 font-bold">{item.rating}★</span></td><td className="p-5 text-sm text-slate-400 max-w-xs truncate">{item.comment}</td></>
                      )}

                      <td className="p-5 text-right">
                        <button onClick={() => handleDelete(activeTab, item.id)} disabled={activeTab === 'users' && item.role === 'admin'} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded disabled:opacity-30 transition-all">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data[activeTab].length === 0 && (
                    <tr><td colSpan="5" className="p-10 text-center text-slate-500">No {activeTab} found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
