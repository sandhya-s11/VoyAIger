import { useState, useEffect } from 'react';
import { FaStar, FaMapMarkerAlt } from 'react-icons/fa';
import { destinationAPI } from '../services/api';

const fallbackDestinations = [
  { id: 1, name: 'Goa', country: 'India', minPrice: 5000, rating: 4.5, imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600', category: 'beach' },
  { id: 2, name: 'Dubai', country: 'UAE', minPrice: 40000, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600', category: 'city' },
  { id: 3, name: 'Paris', country: 'France', minPrice: 80000, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600', category: 'city' },
  { id: 4, name: 'Bali', country: 'Indonesia', minPrice: 35000, rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600', category: 'beach' },
  { id: 5, name: 'Maldives', country: 'Maldives', minPrice: 80000, rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600', category: 'beach' },
  { id: 6, name: 'Kerala', country: 'India', minPrice: 10000, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600', category: 'beach' },
];

export default function Trending() {
  const [destinations, setDestinations] = useState(fallbackDestinations);

  useEffect(() => {
    destinationAPI.getPopular().then(res => {
      if (res.data && res.data.length > 0) setDestinations(res.data);
    }).catch(() => {});
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Trending Destinations</h2>
          <p className="text-slate-400">Most popular places travelers love</p>
        </div>
        <a href="/destinations" className="btn-glass text-sm hidden md:inline-flex">View All →</a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.slice(0, 6).map((dest, idx) => (
          <div key={dest.id || idx}
            className="group relative rounded-2xl overflow-hidden hover-lift cursor-pointer animate-fade-in-up"
            style={{ animationDelay: `${idx * 0.1}s` }}>
            {/* Image */}
            <div className="relative h-64 md:h-72 overflow-hidden">
              <img src={dest.imageUrl} alt={dest.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Rating Badge */}
              <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full glass text-sm font-semibold text-yellow-300">
                <FaStar className="text-yellow-400" /> {dest.rating}
              </div>

              {/* Category Badge */}
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider glass text-blue-300">
                {dest.category}
              </div>
            </div>

            {/* Content */}
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="text-xl font-bold text-white mb-1">{dest.name}</h3>
              <div className="flex items-center gap-1 text-slate-300 text-sm mb-3">
                <FaMapMarkerAlt className="text-blue-400" /> {dest.country}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Starting from</span>
                  <p className="text-xl font-bold text-emerald-400">₹{dest.minPrice?.toLocaleString('en-IN')}</p>
                </div>
                <button className="btn-primary text-sm px-4 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Explore →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
