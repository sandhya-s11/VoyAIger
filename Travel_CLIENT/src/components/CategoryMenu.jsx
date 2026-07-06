import { FaPlane, FaHotel, FaTrain, FaBus, FaTaxi, FaBox, FaBrain, FaMapMarkedAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const categories = [
  { to: '/flights', label: 'Flights', icon: <FaPlane />, color: 'from-blue-500 to-cyan-500', desc: 'Best fares' },
  { to: '/hotels', label: 'Hotels', icon: <FaHotel />, color: 'from-orange-500 to-pink-500', desc: 'Top rated' },
  { to: '/trains', label: 'Trains', icon: <FaTrain />, color: 'from-green-500 to-emerald-500', desc: 'IRCTC' },
  { to: '/buses', label: 'Buses', icon: <FaBus />, color: 'from-red-500 to-orange-500', desc: 'AC & Non-AC' },
  { to: '/cabs', label: 'Cabs', icon: <FaTaxi />, color: 'from-yellow-500 to-amber-500', desc: 'City rides' },
  { to: '/packages', label: 'Packages', icon: <FaBox />, color: 'from-purple-500 to-indigo-500', desc: 'Holidays' },
  { to: '/ai-planner', label: 'AI Trips', icon: <FaBrain />, color: 'from-pink-500 to-rose-500', desc: 'Smart plans' },
  { to: '/destinations', label: 'Explore', icon: <FaMapMarkedAlt />, color: 'from-teal-500 to-cyan-500', desc: 'Destinations' },
];

export default function CategoryMenu() {
  return (
    <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20 mb-20">
      <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
        {categories.map((cat, i) => (
          <Link key={cat.to} to={cat.to}
            className="card-glass flex flex-col items-center justify-center text-center p-3 md:p-4 group cursor-pointer animate-fade-in-up h-full w-full overflow-hidden"
            style={{ animationDelay: `${i * 0.05}s` }}>
            <div className={`w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white text-lg md:text-xl mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
              {cat.icon}
            </div>
            <p className="text-xs md:text-sm font-bold text-white whitespace-nowrap">{cat.label}</p>
            <p className="text-xs text-slate-400 mt-0.5 hidden md:block">{cat.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
