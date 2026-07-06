import { Link } from 'react-router-dom';
import { FaPlane, FaHeart, FaInstagram, FaTwitter, FaFacebook, FaYoutube } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <span className="text-2xl">✈️</span>
              <span className="text-xl font-bold gradient-text">VoyAIger</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              AI-powered travel platform for smart trip planning, booking, and unforgettable experiences.
            </p>
            <div className="flex gap-3">
              {[FaInstagram, FaTwitter, FaFacebook, FaYoutube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl glass flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Travel</h3>
            <div className="space-y-3">
              {[{to:'/flights',l:'Flights'},{to:'/hotels',l:'Hotels'},{to:'/trains',l:'Trains'},{to:'/buses',l:'Buses'},{to:'/cabs',l:'Cabs'},{to:'/packages',l:'Holiday Packages'}].map(link => (
                <Link key={link.to} to={link.to} className="block text-sm text-slate-400 hover:text-white transition-colors">{link.l}</Link>
              ))}
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-white mb-4">Features</h3>
            <div className="space-y-3">
              {[{to:'/ai-planner',l:'AI Trip Planner'},{to:'/destinations',l:'Explore Destinations'},{to:'/dashboard',l:'My Dashboard'},{to:'#',l:'Price Comparison'},{to:'#',l:'Travel Guides'},{to:'#',l:'Reviews & Ratings'}].map(link => (
                <Link key={link.l} to={link.to} className="block text-sm text-slate-400 hover:text-white transition-colors">{link.l}</Link>
              ))}
            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-white mb-4">Support</h3>
            <div className="space-y-3 text-sm text-slate-400">
              <p>📧 support@voyaiger.com</p>
              <p>📞 +91-1800-123-4567</p>
              <p>🕐 24/7 Customer Support</p>
            </div>
            <div className="mt-6 glass rounded-xl p-4">
              <p className="text-sm font-medium text-white mb-1">Download Our App</p>
              <p className="text-xs text-slate-400">Coming soon on iOS & Android</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            © 2026 VoyAIger. Made with <FaHeart className="inline text-red-400 mx-1" /> in India
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
