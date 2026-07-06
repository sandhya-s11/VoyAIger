import Navbar from '../components/Navbar';
import HeroSearch from '../components/HeroSearch';
import CategoryMenu from '../components/CategoryMenu';
import Trending from '../components/Trending';
import Footer from '../components/Footer';
import AIChat from '../components/AIChat';
import { FaShieldAlt, FaHeadset, FaRupeeSign, FaBrain, FaStar } from 'react-icons/fa';

const features = [
  { icon: <FaBrain />, title: 'AI Trip Planning', desc: 'Get personalized itineraries based on your budget, preferences, and travel style.', color: 'from-purple-500 to-pink-500' },
  { icon: <FaRupeeSign />, title: 'Best Prices in ₹', desc: 'Compare prices across flights, hotels, and packages. Always get the best deal.', color: 'from-emerald-500 to-teal-500' },
  { icon: <FaShieldAlt />, title: 'Secure Booking', desc: 'Bank-grade security with instant confirmation and hassle-free cancellation.', color: 'from-blue-500 to-cyan-500' },
  { icon: <FaHeadset />, title: '24/7 AI Support', desc: 'Our AI assistant is always available to help with travel queries and guidance.', color: 'from-orange-500 to-red-500' },
];

const testimonials = [
  { name: 'Priya Sharma', location: 'Delhi', text: 'The AI planner created a perfect Goa itinerary in seconds! Saved me hours of research.', rating: 5, avatar: 'P' },
  { name: 'Rahul Verma', location: 'Mumbai', text: 'Best flight prices I found anywhere. The booking was smooth and confirmed instantly.', rating: 5, avatar: 'R' },
  { name: 'Anita Patel', location: 'Bangalore', text: 'Family trip to Kerala was flawlessly planned. The AI suggested activities perfect for kids too!', rating: 5, avatar: 'A' },
];

export default function Home() {
  return (
    <div className="min-h-screen gradient-dark">
      <Navbar />
      <HeroSearch />
      <CategoryMenu />
      <Trending />

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Why Choose VoyAIger?</h2>
          <p className="text-slate-400 max-w-xl mx-auto">AI-powered travel platform designed for modern travelers</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card-glass text-center p-8 animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white text-2xl mb-5 shadow-lg`}>
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">What Travelers Say</h2>
          <p className="text-slate-400">Join thousands of happy travelers</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="card-glass p-6 animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, j) => <FaStar key={j} className="text-yellow-400" />)}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 py-20">
        <div className="gradient-primary rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-black/10" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready for Your Next Adventure?</h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">Let our AI plan the perfect trip. Sign up free and start exploring today.</p>
            <a href="/login" className="inline-block bg-white text-blue-600 font-bold px-8 py-4 rounded-xl hover:scale-105 transition-transform shadow-lg">
              Get Started Free →
            </a>
          </div>
        </div>
      </section>

      <Footer />
      <AIChat />
    </div>
  );
}
