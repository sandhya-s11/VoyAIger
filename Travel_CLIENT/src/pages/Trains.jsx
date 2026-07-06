import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaTrain, FaMapMarkerAlt, FaClock } from 'react-icons/fa';

const trainData = [
  { id: 1, name: 'Rajdhani Express', number: '12951', from: 'Mumbai Central', to: 'New Delhi', dep: '17:00', arr: '08:32', duration: '15h 32m', type: 'Premium', classes: [{ type: '1A', price: 4800 }, { type: '2A', price: 2900 }, { type: '3A', price: 2100 }] },
  { id: 2, name: 'Shatabdi Express', number: '12001', from: 'New Delhi', to: 'Bhopal', dep: '06:00', arr: '14:25', duration: '8h 25m', type: 'Premium', classes: [{ type: 'EA', price: 2500 }, { type: 'CC', price: 1200 }] },
  { id: 3, name: 'Vande Bharat', number: '22436', from: 'New Delhi', to: 'Varanasi', dep: '06:00', arr: '14:00', duration: '8h 00m', type: 'Superfast', classes: [{ type: 'EC', price: 3300 }, { type: 'CC', price: 1750 }] },
  { id: 4, name: 'Duronto Express', number: '12223', from: 'LTT Mumbai', to: 'Ernakulam', dep: '20:50', arr: '18:10', duration: '21h 20m', type: 'Premium', classes: [{ type: '1A', price: 5200 }, { type: '2A', price: 3100 }, { type: '3A', price: 2300 }] },
  { id: 5, name: 'Garib Rath', number: '12909', from: 'Bandra Terminus', to: 'Hazrat Nizamuddin', dep: '17:30', arr: '10:15', duration: '16h 45m', type: 'Express', classes: [{ type: '3A', price: 1100 }] },
  { id: 6, name: 'Coromandel Express', number: '12841', from: 'Howrah', to: 'Chennai Central', dep: '15:20', arr: '16:50', duration: '25h 30m', type: 'Superfast', classes: [{ type: '1A', price: 4100 }, { type: '2A', price: 2400 }, { type: '3A', price: 1700 }, { type: 'SL', price: 650 }] },
];

export default function Trains() {
  const [search, setSearch] = useState({ from: '', to: '' });
  const [showBooking, setShowBooking] = useState(null);
  const [selectedClass, setSelectedClass] = useState({});
  const { user } = useAuth();
  const navigate = useNavigate();

  const filtered = trainData.filter(t => 
    (!search.from || t.from.toLowerCase().includes(search.from.toLowerCase())) &&
    (!search.to || t.to.toLowerCase().includes(search.to.toLowerCase()))
  );

  const handleClassSelect = (trainId, clsIndex) => {
    setSelectedClass({ ...selectedClass, [trainId]: clsIndex });
  };

  const handleBook = (train) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    const clsIdx = selectedClass[train.id] || 0;
    const selectedCls = train.classes[clsIdx];
    
    setShowBooking({
      name: `${train.name} (${train.number})`,
      price: selectedCls.price,
      displayDetails: { Route: `${train.from} → ${train.to}`, Time: `${train.dep} - ${train.arr}`, Duration: train.duration, Class: selectedCls.type },
      details: { name: train.name, trainNumber: train.number, fromLocation: train.from, toLocation: train.to, classClass: selectedCls.type }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">🚂 Book Trains</h1>
          <p className="text-slate-400">IRCTC authorized train bookings</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400" />
              <input type="text" placeholder="From Station" className="input-glass pl-11" value={search.from} onChange={(e) => setSearch({...search, from: e.target.value})} />
            </div>
            <div className="relative">
              <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
              <input type="text" placeholder="To Station" className="input-glass pl-11" value={search.to} onChange={(e) => setSearch({...search, to: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((train, i) => (
            <div key={train.id} className="card-glass p-5 flex flex-col md:flex-row justify-between gap-6 animate-fade-in-up" style={{animationDelay:`${i*0.1}s`}}>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <FaTrain size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">{train.name}</h3>
                    <p className="text-xs text-slate-400">#{train.number} • <span className="text-emerald-400">{train.type}</span></p>
                  </div>
                </div>

                <div className="flex items-center gap-8 pl-13">
                  <div>
                    <p className="font-bold text-white text-lg">{train.dep}</p>
                    <p className="text-xs text-slate-400">{train.from}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center px-4">
                    <FaClock className="text-slate-500 mb-1" size={12} />
                    <p className="text-xs text-slate-400">{train.duration}</p>
                  </div>
                  <div>
                    <p className="font-bold text-white text-lg">{train.arr}</p>
                    <p className="text-xs text-slate-400">{train.to}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-end gap-3 min-w-[250px]">
                <div className="flex gap-2">
                  {train.classes.map((cls, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => handleClassSelect(train.id, idx)}
                      className={`flex-1 py-1.5 px-2 rounded border text-xs text-center transition-colors ${
                        (selectedClass[train.id] || 0) === idx 
                          ? 'bg-blue-500 border-blue-500 text-white' 
                          : 'border-slate-600 text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <span className="block font-bold">{cls.type}</span>
                      <span className="block opacity-80">₹{cls.price}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => handleBook(train)} className="btn-primary w-full py-2.5">
                  Book {train.classes[selectedClass[train.id] || 0].type}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="train" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
