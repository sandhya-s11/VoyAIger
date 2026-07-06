import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaBus, FaMapMarkerAlt, FaStar, FaSnowflake } from 'react-icons/fa';

const busData = [
  { id: 1, operator: 'VRL Travels', route: 'Bangalore → Mumbai', type: 'Volvo A/C Semi Sleeper', dep: '19:30', arr: '09:00', duration: '13h 30m', price: 1500, rating: 4.5, ac: true },
  { id: 2, operator: 'SRS Travels', route: 'Chennai → Bangalore', type: 'Non A/C Sleeper', dep: '22:00', arr: '06:00', duration: '8h 00m', price: 850, rating: 4.1, ac: false },
  { id: 3, operator: 'Orange Tours', route: 'Hyderabad → Pune', type: 'Scania A/C Multi Axle', dep: '20:00', arr: '07:30', duration: '11h 30m', price: 1800, rating: 4.7, ac: true },
  { id: 4, operator: 'IntrCity SmartBus', route: 'Delhi → Manali', type: 'Volvo A/C Sleeper', dep: '18:00', arr: '08:00', duration: '14h 00m', price: 1600, rating: 4.6, ac: true },
  { id: 5, operator: 'Zingbus', route: 'Delhi → Jaipur', type: 'Premium A/C Seater', dep: '06:00', arr: '11:00', duration: '5h 00m', price: 550, rating: 4.4, ac: true },
];

export default function Buses() {
  const [search, setSearch] = useState('');
  const [showBooking, setShowBooking] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const filtered = busData.filter(b => !search || b.route.toLowerCase().includes(search.toLowerCase()) || b.operator.toLowerCase().includes(search.toLowerCase()));

  const handleBook = (bus) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    const [from, to] = bus.route.split(' → ');
    setShowBooking({
      name: bus.operator,
      price: bus.price,
      displayDetails: { Route: bus.route, Type: bus.type, Time: `${bus.dep} - ${bus.arr}`, Duration: bus.duration },
      details: { name: bus.operator, busType: bus.type, fromLocation: from, toLocation: to }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">🚌 Book Buses</h1>
          <p className="text-slate-400">Comfortable journeys across India</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 mb-8 max-w-xl mx-auto">
          <div className="relative">
            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
            <input type="text" placeholder="Search route (e.g. Delhi to Jaipur)" className="input-glass pl-11" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((bus, i) => (
            <div key={bus.id} className="card-glass p-5 flex flex-col md:flex-row justify-between gap-4 animate-fade-in-up" style={{animationDelay:`${i*0.1}s`}}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg text-white">{bus.operator}</h3>
                  <div className="flex items-center gap-1 bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs">
                    <FaStar size={10} /> {bus.rating}
                  </div>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1 mb-4">
                  {bus.type} {bus.ac && <FaSnowflake className="text-blue-300 ml-1" size={12} title="A/C" />}
                </p>
                <div className="flex items-center gap-6">
                  <div>
                    <h4 className="text-xl font-bold text-white">{bus.dep}</h4>
                    <p className="text-xs text-slate-400">{bus.route.split(' → ')[0]}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-1">{bus.duration}</p>
                    <div className="w-16 h-px bg-slate-600 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-500" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">{bus.arr}</h4>
                    <p className="text-xs text-slate-400">{bus.route.split(' → ')[1]}</p>
                  </div>
                </div>
              </div>

              <div className="flex md:flex-col justify-between items-end md:justify-center border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 min-w-[150px]">
                <div className="text-right mb-2">
                  <p className="text-xs text-slate-400 line-through">₹{Math.floor(bus.price * 1.2)}</p>
                  <p className="text-2xl font-bold text-emerald-400">₹{bus.price.toLocaleString('en-IN')}</p>
                </div>
                <button onClick={() => handleBook(bus)} className="btn-primary py-2 px-6 w-full md:w-auto">Book Seat</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="bus" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
