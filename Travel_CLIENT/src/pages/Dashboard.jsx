import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, tripAPI, authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaUserEdit, FaSuitcaseRolling, FaHistory, FaTimesCircle, FaCheckCircle, FaRupeeSign, FaCalendarAlt, FaMapMarkerAlt, FaPlane, FaHotel, FaBrain, FaCamera, FaLock, FaChartBar, FaMapPin, FaCompass, FaEye, FaEyeSlash, FaClock, FaArrowRight } from 'react-icons/fa';

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState({ old: false, new: false, confirm: false });
  const [changingPassword, setChangingPassword] = useState(false);
  useEffect(() => {
    if (user) {
      Promise.all([
        bookingAPI.getUserBookings(user.id).catch(() => ({ data: [] })),
        tripAPI.getUserTrips(user.id).catch(() => ({ data: [] }))
      ]).then(([bookingRes, tripRes]) => {
        setBookings(bookingRes.data);
        setTrips(tripRes.data);
      }).finally(() => setLoading(false));
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) return;
    try {
      const res = await authAPI.updateProfile({ name: editName, phone: editPhone, bio: editBio });
      updateUser(res.data.data);
      setEditMode(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64 = event.target.result;
        setProfileAvatar(base64);
        const res = await authAPI.updateProfile({ avatar: base64 });
        updateUser(res.data.data);
        toast.success('Avatar updated');
      } catch (err) {
        toast.error('Failed to upload avatar');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async () => {
    if (!passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setChangingPassword(true);
    try {
      await authAPI.changePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const calculateTravelStats = () => {
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
    const citiesVisited = new Set(confirmedBookings.map(b => b.bookingDetails?.destination)).size;
    const totalNights = confirmedBookings.reduce((sum, b) => sum + (b.bookingDetails?.nights || 0), 0);
    const totalKm = confirmedBookings.reduce((sum, b) => sum + (b.bookingDetails?.distance || 0), 0);
    return { citiesVisited, totalNights, totalKm };
  };

  const getMonthlySpending = () => {
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
    const monthlyData = {};
    const categoryData = {};

    confirmedBookings.forEach(b => {
      const month = new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      monthlyData[month] = (monthlyData[month] || 0) + (b.amount || 0);

      const category = b.bookingType || 'other';
      categoryData[category] = (categoryData[category] || 0) + (b.amount || 0);
    });

    return { monthlyData, categoryData };
  };

  const getUpcomingTrips = () => {
    const now = new Date();
    return bookings
      .filter(b => b.status === 'confirmed' && new Date(b.bookingDetails?.travelDate) > now)
      .sort((a, b) => new Date(a.bookingDetails?.travelDate) - new Date(b.bookingDetails?.travelDate));
  };

  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingAPI.cancel(id);
        toast.success('Booking cancelled');
        setBookings(bookings.map(b => b.bookingId === id ? { ...b, status: 'cancelled' } : b));
      } catch (err) {
        toast.error('Failed to cancel booking');
      }
    }
  };

  if (loading) return <div className="min-h-screen gradient-dark pt-32 pb-16 flex items-center justify-center"><div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  const totalSpent = bookings.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-28">
        <div className="flex flex-col md:flex-row gap-8">

          {/* Sidebar */}
          <div className="md:w-1/4">
            <div className="glass-strong rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-24 gradient-primary opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative w-24 h-24 mx-auto">
                {profileAvatar ? (
                  <img src={profileAvatar} alt="Avatar" className="w-full h-full rounded-full object-cover border-4 border-[#1e293b] shadow-xl" />
                ) : (
                  <div className="w-full h-full rounded-full gradient-primary flex items-center justify-center text-4xl font-bold text-white shadow-xl border-4 border-[#1e293b]">
                    {user.name?.charAt(0)}
                  </div>
                )}
                <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform">
                  <FaCamera className="text-sm" />
                </button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />

              {editMode ? (
                <div className="space-y-3 mt-4 relative z-10">
                  <input type="text" placeholder="Full Name" className="input-glass text-center font-bold text-white" value={editName} onChange={(e) => setEditName(e.target.value)} />
                  <input type="tel" placeholder="Phone" className="input-glass text-center text-white" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                  <textarea placeholder="Bio" className="input-glass text-center text-white text-sm resize-none" rows="2" value={editBio} onChange={(e) => setEditBio(e.target.value)} />
                  <div className="flex gap-2">
                    <button onClick={handleUpdateProfile} className="flex-1 bg-emerald-500 text-white py-2 rounded-xl text-sm font-bold">Save</button>
                    <button onClick={() => { setEditMode(false); setEditName(user.name); setEditPhone(user.phone || ''); setEditBio(user.bio || '') }} className="flex-1 btn-glass py-2 text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="relative z-10">
                  <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
                  <p className="text-sm text-slate-400 mb-1">{user.email}</p>
                  {user.phone && <p className="text-xs text-slate-500 mb-4">{user.phone}</p>}
                  {user.bio && <p className="text-xs text-slate-400 italic mb-4 line-clamp-2">{user.bio}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => setEditMode(true)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium">
                      <FaUserEdit className="text-xs" /> Edit
                    </button>
                    <button onClick={() => setShowPasswordModal(true)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium">
                      <FaLock className="text-xs" /> Password
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="glass-strong rounded-3xl p-3 mt-6 space-y-2">
              {[
                { id: 'overview', icon: <FaHistory />, label: 'Overview', desc: 'Dashboard summary' },
                { id: 'analytics', icon: <FaChartBar />, label: 'Spending Analytics', desc: 'Expense breakdown' },
                { id: 'trips-timeline', icon: <FaClock />, label: 'Upcoming Trips', desc: 'Travel timeline' },
                { id: 'stats', icon: <FaCompass />, label: 'Travel Stats', desc: 'Your journey' },
                { id: 'bookings', icon: <FaSuitcaseRolling />, label: 'My Bookings', desc: 'All bookings' },
                { id: 'trips', icon: <FaBrain />, label: 'AI Trips', desc: 'Itineraries' },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all ${activeTab === tab.id ? 'gradient-primary text-white font-semibold shadow-lg' : 'text-slate-300 hover:bg-white/5'}`}>
                  <div className="flex items-center gap-3 text-left">
                    <span className="text-lg">{tab.icon}</span>
                    <div>
                      <p className="text-xs font-bold">{tab.label}</p>
                      <p className={`text-xs ${activeTab === tab.id ? 'text-white/60' : 'text-slate-500'}`}>{tab.desc}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="md:w-3/4">

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                  <div className="card-glass p-6 group">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform"><FaSuitcaseRolling /></div>
                    <p className="text-3xl font-black text-white">{bookings.length}</p>
                    <p className="text-sm text-slate-400 mt-1">Total Bookings</p>
                  </div>
                  <div className="card-glass p-6 group">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform"><FaRupeeSign /></div>
                    <p className="text-3xl font-black text-white">₹{totalSpent.toLocaleString('en-IN')}</p>
                    <p className="text-sm text-slate-400 mt-1">Amount Spent</p>
                  </div>
                  <div className="card-glass p-6 group">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform"><FaBrain /></div>
                    <p className="text-3xl font-black text-white">{trips.length}</p>
                    <p className="text-sm text-slate-400 mt-1">AI Trips Planned</p>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">Recent Bookings</h3>
                {bookings.length === 0 ? (
                  <div className="glass rounded-xl p-8 text-center text-slate-400">No bookings yet. Start exploring!</div>
                ) : (
                  <div className="space-y-4">
                    {bookings.slice(0, 3).map((booking, i) => (
                      <div key={i} className="card-glass flex flex-row items-center justify-between p-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${booking.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                            {booking.bookingType === 'flight' ? <FaPlane /> : booking.bookingType === 'hotel' ? <FaHotel /> : <FaSuitcaseRolling />}
                          </div>
                          <div>
                            <p className="font-bold text-white uppercase tracking-wider text-xs mb-1 text-blue-400">{booking.bookingType}</p>
                            <p className="text-lg font-bold text-slate-200">{booking.bookingDetails?.name || 'Booking'}</p>
                            <p className="text-xs text-slate-500 mt-1">ID: {booking.bookingId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold flex items-center justify-end gap-1 mb-1 ${booking.status === 'confirmed' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {booking.status === 'confirmed' ? <FaCheckCircle /> : <FaTimesCircle />} {booking.status.toUpperCase()}
                          </p>
                          <p className="font-bold text-white">₹{booking.amount?.toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">Booking History</h2>
                {bookings.length === 0 ? (
                  <div className="glass rounded-xl p-10 text-center text-slate-400">You haven't made any bookings yet.</div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="card-glass p-0 overflow-hidden group">
                        <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 bg-white/[0.02]">
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <span className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400">{booking.bookingType}</span>
                              <span className={`flex items-center gap-1 text-xs font-bold ${booking.status === 'confirmed' ? 'text-emerald-400' : 'text-red-400'}`}>
                                {booking.status === 'confirmed' ? <FaCheckCircle /> : <FaTimesCircle />} {booking.status.toUpperCase()}
                              </span>
                            </div>
                            <h3 className="text-xl font-bold text-white">{booking.bookingDetails?.name || 'Booking Info'}</h3>
                            <p className="text-sm text-slate-500">Booking ID: {booking.bookingId} • Date: {new Date(booking.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="text-left md:text-right">
                            <p className="text-2xl font-black text-white">₹{booking.amount?.toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                        <div className="p-5 flex flex-col md:flex-row justify-between items-center gap-4 bg-black/20">
                          <div className="text-sm text-slate-400 w-full md:w-auto">
                            <p><span className="text-slate-500">Passenger:</span> {booking.passengerDetails?.name} ({booking.passengerDetails?.phone})</p>
                          </div>
                          <div className="flex gap-3 w-full md:w-auto">
                            <button onClick={() => navigate(`/ticket/${booking.bookingId}`)} className="flex-1 md:flex-none btn-primary px-4 py-2 text-sm bg-blue-600">View Ticket</button>
                            {booking.status === 'confirmed' && (
                              <button onClick={() => handleCancelBooking(booking.bookingId)} className="flex-1 md:flex-none btn-glass border-red-500/50 text-red-400 hover:bg-red-500/20 hover:text-red-300 py-2 text-sm">Cancel</button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Trips Tab */}
            {activeTab === 'trips' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">Generated Itineraries</h2>
                {trips.length === 0 ? (
                  <div className="glass rounded-xl p-10 text-center">
                    <div className="w-16 h-16 mx-auto bg-purple-500/20 rounded-full flex items-center justify-center text-3xl mb-4"><FaBrain className="text-purple-400" /></div>
                    <p className="text-slate-400 mb-4">No AI trips generated yet.</p>
                    <button onClick={() => navigate('/ai-planner')} className="btn-primary">Try AI Planner</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {trips.map((trip) => (
                      <div key={trip.id} className="card-glass p-0 hover-lift overflow-hidden group">
                        <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500 w-full" />
                        <div className="p-6">
                          <h3 className="text-2xl font-black text-white mb-2">{trip.destination}</h3>
                          <div className="flex items-center gap-4 text-sm text-slate-400 mb-6 flex-wrap">
                            <span className="flex items-center gap-1"><FaCalendarAlt className="text-emerald-400" /> {trip.days} Days</span>
                            <span className="flex items-center gap-1"><FaRupeeSign className="text-blue-400" /> {trip.budget.toLocaleString('en-IN')}</span>
                            <span className="flex items-center gap-1"><FaUserEdit className="text-purple-400" /> {trip.travelType}</span>
                          </div>

                          <div className="bg-white/5 rounded-xl p-4 max-h-48 overflow-y-auto custom-scrollbar">
                            <h4 className="font-semibold text-white text-sm mb-3">Itinerary Preview</h4>
                            <div className="space-y-4 relative border-l border-slate-700 ml-2 pl-4">
                              {trip.itinerary?.map((item, idx) => (
                                <div key={idx} className="relative">
                                  <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-purple-500" />
                                  <p className="text-xs font-bold text-purple-400 mb-1">{item.day}</p>
                                  <p className="text-sm text-slate-300 line-clamp-2">{item.activity}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">💰 Spending Analytics</h2>

                {bookings.length === 0 ? (
                  <div className="glass rounded-xl p-10 text-center text-slate-400">No spending data available. Make your first booking!</div>
                ) : (
                  <div className="space-y-6">
                    {/* Total Spending */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Total Spending Overview</h3>
                      <p className="text-4xl font-black text-emerald-400">₹{totalSpent.toLocaleString('en-IN')}</p>
                      <p className="text-sm text-slate-400 mt-2">{bookings.filter(b => b.status === 'confirmed').length} confirmed bookings</p>
                    </div>

                    {/* Monthly Spending Chart */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">📊 Monthly Spending Trend</h3>
                      <div className="space-y-3">
                        {Object.entries(getMonthlySpending().monthlyData).slice(-6).map(([month, amount]) => (
                          <div key={month} className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-400 w-14">{month}</span>
                            <div className="flex-1 h-8 bg-white/10 rounded-lg overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg transition-all" style={{ width: `${Math.min(100, (amount / Math.max(...Object.values(getMonthlySpending().monthlyData))) * 100)}%` }} />
                            </div>
                            <span className="text-sm font-bold text-white w-20 text-right">₹{amount.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">🏷️ Category Breakdown</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {Object.entries(getMonthlySpending().categoryData).map(([category, amount]) => {
                          const colors = { 'flight': 'from-blue-500 to-cyan-500', 'hotel': 'from-purple-500 to-pink-500', 'package': 'from-emerald-500 to-teal-500', 'train': 'from-orange-500 to-red-500', 'bus': 'from-yellow-500 to-orange-500', 'cab': 'from-indigo-500 to-purple-500' };
                          const icons = { 'flight': <FaPlane />, 'hotel': <FaHotel />, 'package': <FaSuitcaseRolling /> };
                          return (
                            <div key={category} className={`bg-gradient-to-br ${colors[category] || 'from-slate-500 to-slate-600'} rounded-2xl p-4 text-white`}>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-2xl">{icons[category] || '📦'}</span>
                                <span className="text-xs font-bold uppercase tracking-wider opacity-80">{category}</span>
                              </div>
                              <p className="text-2xl font-black">₹{amount.toLocaleString('en-IN')}</p>
                              <p className="text-xs opacity-70 mt-1">{((amount / totalSpent) * 100).toFixed(1)}% of total</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Average Spending */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">📈 Spending Statistics</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="text-xs text-slate-400 mb-2">Average Booking</p>
                          <p className="text-2xl font-black text-blue-400">₹{bookings.filter(b => b.status === 'confirmed').length > 0 ? (totalSpent / bookings.filter(b => b.status === 'confirmed').length).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0'}</p>
                        </div>
                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="text-xs text-slate-400 mb-2">Highest Booking</p>
                          <p className="text-2xl font-black text-emerald-400">₹{bookings.length > 0 ? Math.max(...bookings.map(b => b.amount || 0)).toLocaleString('en-IN') : '0'}</p>
                        </div>
                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="text-xs text-slate-400 mb-2">Total Bookings</p>
                          <p className="text-2xl font-black text-purple-400">{bookings.filter(b => b.status === 'confirmed').length}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Upcoming Trips Timeline */}
            {activeTab === 'trips-timeline' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">📅 Upcoming Trips Timeline</h2>

                {getUpcomingTrips().length === 0 ? (
                  <div className="glass rounded-xl p-10 text-center">
                    <div className="w-16 h-16 mx-auto bg-blue-500/20 rounded-full flex items-center justify-center text-3xl mb-4"><FaClock className="text-blue-400" /></div>
                    <p className="text-slate-400 mb-4">No upcoming trips scheduled.</p>
                    <button onClick={() => navigate('/flights')} className="btn-primary">Book Now</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {getUpcomingTrips().map((booking, idx) => {
                      const travelDate = new Date(booking.bookingDetails?.travelDate);
                      const now = new Date();
                      const daysLeft = Math.ceil((travelDate - now) / (1000 * 60 * 60 * 24));
                      return (
                        <div key={booking.id} className="glass-strong rounded-2xl p-0 overflow-hidden group hover-lift">
                          {/* Timeline connector */}
                          <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

                          <div className="p-6 flex items-start gap-4">
                            {/* Timeline circle */}
                            <div className="relative flex flex-col items-center">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0 ${idx === 0 ? 'bg-gradient-to-br from-blue-500 to-cyan-500 ring-4 ring-cyan-500/30' : 'bg-gradient-to-br from-slate-600 to-slate-700'}`}>
                                {idx + 1}
                              </div>
                              {idx < getUpcomingTrips().length - 1 && <div className="w-1 h-12 bg-gradient-to-b from-blue-500 to-slate-700 mt-2" />}
                            </div>

                            {/* Trip Info */}
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h3 className="text-lg font-bold text-white">{booking.bookingDetails?.name || 'Booking'}</h3>
                                  <p className="text-sm text-slate-400">📍 {booking.bookingDetails?.destination || 'TBD'}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${daysLeft <= 7 ? 'bg-red-500/20 text-red-400' : daysLeft <= 30 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                  {daysLeft} days left
                                </span>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                <div className="bg-white/5 rounded-lg p-3">
                                  <p className="text-xs text-slate-500 mb-1">📅 Date</p>
                                  <p className="text-sm font-bold text-white">{travelDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</p>
                                </div>
                                <div className="bg-white/5 rounded-lg p-3">
                                  <p className="text-xs text-slate-500 mb-1">✈️ Type</p>
                                  <p className="text-sm font-bold text-white uppercase">{booking.bookingType}</p>
                                </div>
                                <div className="bg-white/5 rounded-lg p-3">
                                  <p className="text-xs text-slate-500 mb-1">💰 Amount</p>
                                  <p className="text-sm font-bold text-emerald-400">₹{booking.amount?.toLocaleString('en-IN')}</p>
                                </div>
                                <div className="bg-white/5 rounded-lg p-3">
                                  <p className="text-xs text-slate-500 mb-1">🎫 Booking ID</p>
                                  <p className="text-sm font-bold text-blue-400">{booking.bookingId?.slice(-6)}</p>
                                </div>
                              </div>

                              <button onClick={() => navigate(`/ticket/${booking.bookingId}`)} className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-bold transition-colors">
                                View Details <FaArrowRight className="text-xs" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Travel Stats Tab */}
            {activeTab === 'stats' && (
              <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold text-white mb-6">🌍 Your Travel Statistics</h2>

                {bookings.length === 0 ? (
                  <div className="glass rounded-xl p-10 text-center text-slate-400">Start booking trips to see your travel stats!</div>
                ) : (
                  <div className="space-y-6">
                    {/* Main Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="glass-strong rounded-3xl p-8 text-center group hover-lift">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                          <FaMapPin />
                        </div>
                        <p className="text-4xl font-black text-blue-400 mb-2">{calculateTravelStats().citiesVisited}</p>
                        <p className="text-sm text-slate-400">Cities Explored</p>
                        <p className="text-xs text-slate-500 mt-2">Across your confirmed bookings</p>
                      </div>

                      <div className="glass-strong rounded-3xl p-8 text-center group hover-lift">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                          <FaCalendarAlt />
                        </div>
                        <p className="text-4xl font-black text-emerald-400 mb-2">{calculateTravelStats().totalNights}</p>
                        <p className="text-sm text-slate-400">Nights Away</p>
                        <p className="text-xs text-slate-500 mt-2">Total accommodation nights</p>
                      </div>

                      <div className="glass-strong rounded-3xl p-8 text-center group hover-lift">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                          <FaCompass />
                        </div>
                        <p className="text-4xl font-black text-purple-400 mb-2">{calculateTravelStats().totalKm.toLocaleString()}</p>
                        <p className="text-sm text-slate-400">Kilometers Traveled</p>
                        <p className="text-xs text-slate-500 mt-2">Total distance covered</p>
                      </div>
                    </div>

                    {/* Achievements Section */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">🏆 Travel Achievements</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {calculateTravelStats().citiesVisited >= 5 && (
                          <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 border border-yellow-500/30">
                            <p className="text-lg font-bold text-yellow-300">🌟 Adventurer</p>
                            <p className="text-xs text-yellow-200">Visited 5+ cities</p>
                          </div>
                        )}
                        {calculateTravelStats().totalNights >= 30 && (
                          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-4 border border-purple-500/30">
                            <p className="text-lg font-bold text-purple-300">🌙 Night Owl</p>
                            <p className="text-xs text-purple-200">30+ nights traveled</p>
                          </div>
                        )}
                        {bookings.filter(b => b.status === 'confirmed').length >= 10 && (
                          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-4 border border-blue-500/30">
                            <p className="text-lg font-bold text-blue-300">✈️ Frequent Traveler</p>
                            <p className="text-xs text-blue-200">10+ confirmed bookings</p>
                          </div>
                        )}
                        {totalSpent >= 100000 && (
                          <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl p-4 border border-emerald-500/30">
                            <p className="text-lg font-bold text-emerald-300">💎 Premium Explorer</p>
                            <p className="text-xs text-emerald-200">₹1,00,000+ spent</p>
                          </div>
                        )}
                        {bookings.length > 0 && !calculateTravelStats().citiesVisited >= 5 && (
                          <div className="bg-gradient-to-br from-slate-500/20 to-slate-600/20 rounded-2xl p-4 border border-slate-500/30">
                            <p className="text-lg font-bold text-slate-300">🎯 Getting Started</p>
                            <p className="text-xs text-slate-400">Keep booking to unlock achievements!</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Travel Summary */}
                    <div className="glass-strong rounded-3xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">📊 Travel Summary</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-3 border-b border-white/10">
                          <span className="text-slate-400">Total Confirmed Bookings</span>
                          <span className="text-lg font-bold text-white">{bookings.filter(b => b.status === 'confirmed').length}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-white/10">
                          <span className="text-slate-400">Total Amount Spent</span>
                          <span className="text-lg font-bold text-emerald-400">₹{totalSpent.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-white/10">
                          <span className="text-slate-400">Average Spending Per Trip</span>
                          <span className="text-lg font-bold text-blue-400">₹{bookings.filter(b => b.status === 'confirmed').length > 0 ? (totalSpent / bookings.filter(b => b.status === 'confirmed').length).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-strong rounded-3xl p-8 max-w-md w-full animate-fade-in-up">
            <h2 className="text-2xl font-bold text-white mb-6">Change Password</h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.old ? 'text' : 'password'}
                    placeholder="Enter current password"
                    className="input-glass pr-10"
                    value={passwordData.oldPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, old: !showPasswords.old })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPasswords.old ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    placeholder="Enter new password (min 6 chars)"
                    className="input-glass pr-10"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPasswords.new ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    className="input-glass pr-10"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPasswords.confirm ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                }}
                className="flex-1 btn-glass py-3 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                disabled={changingPassword}
                className="flex-1 btn-primary py-3 rounded-xl font-bold disabled:opacity-60"
              >
                {changingPassword ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
