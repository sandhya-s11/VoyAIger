import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaCalendarDay, FaUserFriends, FaHotel, FaCar, FaMapSigns } from 'react-icons/fa';

const packageData = [
  { id: 1, name: 'Romantic Goa Getaway', location: 'Goa', duration: '4 Days / 3 Nights', price: 15999, originalPrice: 20000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600', includes: ['hotel', 'transfer', 'sightseeing'], desc: 'Enjoy relaxing beaches, vibrant nightlife and Portuguese heritage.' },
  { id: 2, name: 'Dubai Extravaganza', location: 'Dubai, UAE', duration: '5 Days / 4 Nights', price: 45000, originalPrice: 55000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600', includes: ['hotel', 'transfer', 'sightseeing', 'flight'], desc: 'Experience desert safari, Burj Khalifa, and luxury shopping.' },
  { id: 3, name: 'Kerala Backwaters & Hills', location: 'Kerala', duration: '6 Days / 5 Nights', price: 24500, originalPrice: 30000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600', includes: ['hotel', 'transfer', 'sightseeing', 'meals'], desc: 'Munnar tea gardens, Alleppey houseboat, and Kochi heritage.' },
  { id: 4, name: 'Bali Tropical Paradise', location: 'Bali, Indonesia', duration: '7 Days / 6 Nights', price: 55000, originalPrice: 65000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600', includes: ['hotel', 'transfer', 'sightseeing', 'flight'], desc: 'Ubud rice terraces, beach clubs, and ancient temples.' },
  { id: 5, name: 'Majestic Rajasthan', location: 'Rajasthan', duration: '7 Days / 6 Nights', price: 32000, originalPrice: 40000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600', includes: ['hotel', 'transfer', 'sightseeing'], desc: 'Jaipur, Jodhpur, and Udaipur royal palace tours.' },
  { id: 6, name: 'Leh Ladakh Expedition', location: 'Ladakh', duration: '6 Days / 5 Nights', price: 28000, originalPrice: 35000, users: 'Per Person', image: 'https://images.unsplash.com/photo-1626015365107-aa4c935e4dca?w=600', includes: ['hotel', 'transfer', 'sightseeing', 'meals'], desc: 'Pangong Lake, Nubra Valley, and high-altitude passes.' },
];

export default function Packages() {
  const [showBooking, setShowBooking] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleBook = (pkg) => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    
    setShowBooking({
      name: pkg.name,
      price: pkg.price,
      displayDetails: { Location: pkg.location, Duration: pkg.duration, Inclusions: pkg.includes.join(', ') },
      details: { name: pkg.name, location: pkg.location, packageType: 'holiday_package' }
    });
  };

  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <div className="pt-24 pb-16 max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">🌴 Holiday Packages</h1>
          <p className="text-slate-400">Curated itineraries for unforgettable experiences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {packageData.map((pkg, i) => (
            <div key={pkg.id} className="card-glass p-0 overflow-hidden flex flex-col hover-lift animate-fade-in-up" style={{animationDelay:`${i*0.1}s`}}>
              <div className="relative h-56 overflow-hidden group">
                <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute top-4 right-4 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                  {Math.round((pkg.originalPrice - pkg.price) / pkg.originalPrice * 100)}% OFF
                </div>
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="glass px-2 py-1 rounded text-xs text-white font-medium flex items-center gap-1 backdrop-blur-md">
                    <FaCalendarDay /> {pkg.duration}
                  </span>
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-bold text-white mb-1">{pkg.name}</h3>
                <p className="text-sm text-blue-400 flex items-center gap-1 mb-4">
                  <FaMapMarkerAlt /> {pkg.location}
                </p>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed line-clamp-2">
                  {pkg.desc}
                </p>
                
                <div className="flex gap-4 mb-6 pt-4 border-t border-white/10 text-slate-400 text-xs">
                  {pkg.includes.includes('hotel') && <div className="flex flex-col items-center"><FaHotel className="text-lg mb-1" /> Hotels</div>}
                  {pkg.includes.includes('transfer') && <div className="flex flex-col items-center"><FaCar className="text-lg mb-1" /> Transfers</div>}
                  {pkg.includes.includes('sightseeing') && <div className="flex flex-col items-center"><FaMapSigns className="text-lg mb-1" /> Sightseeing</div>}
                  {pkg.includes.includes('meals') && <div className="flex flex-col items-center whitespace-nowrap"><span className="text-lg mb-1">🍽️</span> Meals</div>}
                </div>
                
                <div className="mt-auto flex justify-between items-end">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-slate-500 line-through decoration-red-500/50">₹{pkg.originalPrice.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-slate-400">{pkg.users}</span>
                    </div>
                    <p className="text-2xl font-black text-emerald-400">₹{pkg.price.toLocaleString('en-IN')}</p>
                  </div>
                  <button onClick={() => handleBook(pkg)} className="btn-primary py-2.5 px-6 shrink-0">Book</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {showBooking && <BookingModal item={showBooking} bookingType="package" onClose={() => setShowBooking(null)} />}
    </div>
  );
}
