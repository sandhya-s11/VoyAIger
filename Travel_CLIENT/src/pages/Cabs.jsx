import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaTaxi, FaCarSide, FaUsers, FaSuitcase, FaCheckCircle } from 'react-icons/fa';

const cabData = [
  { id: 1, type: 'Mini', cars: 'Swift, Indica, Micra', seats: 4, bags: 2, pricePerKm: 12, basePrice: 150, image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400' },
  { id: 2, type: 'Sedan', cars: 'Dzire, Etios, Amaze', seats: 4, bags: 3, pricePerKm: 15, basePrice: 200, image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400' },
  { id: 3, type: 'SUV', cars: 'Innova, Ertiga, Xylo', seats: 6, bags: 4, pricePerKm: 20, basePrice: 300, image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400' },
  { id: 4, type: 'Luxury', cars: 'Mercedes, BMW, Audi', seats: 4, bags: 3, pricePerKm: 45, basePrice: 1000, image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400' },
];

export default function Cabs() {
  const [search, setSearch] = useState({ pickup: '', drop: '' });
  const [showBooking, setShowBooking] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock distance for calculation if inputs exist
  const distance = (search.pickup && search.drop) ? Math.floor(Math.random() * 50) + 10 : 25;

  const handleBook = (cab) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    if (!search.pickup || !search.drop) { toast.error('Please enter pickup and drop locations'); return; }
    
    const estPrice = cab.basePrice + (cab.pricePerKm * distance);

    setShowBooking({
      name: `${cab.type} Cab`,
      price: estPrice,
      displayDetails: { Route: `${search.pickup} → ${search.drop}`, 'Est. Distance': `${distance} km`, Cars: cab.cars },
      details: { name: `${cab.type} Cab`, cabType: cab.type, pickupLocation: search.pickup, dropLocation: search.drop }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">🚕 Book Cabs</h1>
          <p className="text-slate-400">City rides and outstation trips at transparent prices</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 mb-10 max-w-3xl mx-auto bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/20">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-emerald-400" />
              <input type="text" placeholder="Pickup Location" className="input-glass pl-10 border-white/20" value={search.pickup} onChange={(e) => setSearch({...search, pickup: e.target.value})} />
            </div>
            <div className="flex-1 flex justify-center items-center py-2 md:py-0 md:w-10">
              <div className="w-px h-6 md:w-6 md:h-px bg-slate-500" />
            </div>
            <div className="flex-1 relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-red-500" />
              <input type="text" placeholder="Drop Location" className="input-glass pl-10 border-white/20" value={search.drop} onChange={(e) => setSearch({...search, drop: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cabData.map((cab, i) => {
            const displayPrice = cab.basePrice + (cab.pricePerKm * distance);
            return (
              <div key={cab.id} className="card-glass p-0 overflow-hidden flex flex-row animate-fade-in-up" style={{animationDelay:`${i*0.1}s`}}>
                <div className="w-1/3 p-4 flex items-center justify-center bg-white/5 relative">
                  <img src={cab.image} alt={cab.type} className="w-full object-contain rounded-lg shadow-2xl" />
                </div>
                <div className="w-2/3 p-5 flex flex-col justify-center border-l border-white/10">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white">{cab.type}</h3>
                    <div className="text-right">
                      <p className="text-sm text-slate-400">Est. Price</p>
                      <p className="text-xl font-bold text-emerald-400">₹{displayPrice}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">{cab.cars}</p>
                  
                  <div className="flex gap-4 mb-5">
                    <span className="flex items-center gap-1 text-xs text-slate-300 bg-white/10 px-2 py-1 rounded">
                      <FaUsers className="text-blue-400" /> {cab.seats}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-300 bg-white/10 px-2 py-1 rounded">
                      <FaSuitcase className="text-yellow-400" /> {cab.bags}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-300 bg-white/10 px-2 py-1 rounded">
                      <FaCarSide className="text-green-400" /> A/C
                    </span>
                  </div>

                  <button onClick={() => handleBook(cab)} className="btn-primary w-full py-2">Select Cab</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="cab" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
