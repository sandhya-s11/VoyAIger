import { useState } from 'react';
import Navbar from '../components/Navbar';
import { FaMapMarkerAlt, FaLightbulb, FaGem, FaSearch, FaTag } from 'react-icons/fa';

const BLOG_POSTS = [
  {
    id: 1, destination: 'Goa', category: 'beach', tag: 'Hidden Gem',
    title: 'Secret Beaches of North Goa Nobody Talks About',
    author: 'Priya S.', date: 'Dec 2024', readTime: '4 min',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600',
    excerpt: 'Skip Baga and Calangute. Discover Ashwem, Morjim, and Mandrem — pristine stretches where you can actually hear the waves.',
    tips: ['Visit Ashwem beach at sunrise for zero crowds', 'Morjim is a turtle nesting site — visit Oct-Feb', 'Mandrem has the best shacks for fresh catch'],
    gem: 'Chapora Fort at sunset — better views than Aguada, half the tourists',
  },
  {
    id: 2, destination: 'Manali', category: 'mountain', tag: 'Travel Tip',
    title: 'Manali in Winter: What Nobody Tells You',
    author: 'Rahul K.', date: 'Jan 2025', readTime: '5 min',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600',
    excerpt: 'January Manali is magical — snow-covered streets, empty cafes, and Rohtang Pass all to yourself. Here\'s how to do it right.',
    tips: ['Book hotels with central heating — not all have it', 'Carry chains for your vehicle or hire a local driver', 'Old Manali has better vibes than Mall Road'],
    gem: 'Naggar Castle — a 500-year-old fort turned heritage hotel with valley views',
  },
  {
    id: 3, destination: 'Jaipur', category: 'heritage', tag: 'Local Tips',
    title: 'Eating Like a Local in the Pink City',
    author: 'Ananya M.', date: 'Nov 2024', readTime: '3 min',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600',
    excerpt: 'Forget the tourist restaurants. The real Jaipur food scene is in its bylanes — dal baati churma, pyaaz kachori, and lassi that will ruin all other lassi for you.',
    tips: ['Lassiwala on MI Road opens at 8am — queue early', 'Rawat Mishthan Bhandar for the best pyaaz kachori', 'Chokhi Dhani is touristy but worth one evening'],
    gem: 'Panna Meena Ka Kund — a stepwell that\'s Instagram gold with zero crowds',
  },
  {
    id: 4, destination: 'Kerala', category: 'beach', tag: 'Itinerary',
    title: '7 Days in Kerala: The Perfect Backwaters Route',
    author: 'Deepak R.', date: 'Feb 2025', readTime: '6 min',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600',
    excerpt: 'Alleppey to Kumarakom to Vembanad — the backwater circuit that covers everything without the tourist rush.',
    tips: ['Book a houseboat for at least one night', 'Avoid peak season (Dec-Jan) for better prices', 'Munnar tea estates are best at dawn'],
    gem: 'Kumarakom Bird Sanctuary at 6am — hundreds of migratory birds, almost no visitors',
  },
  {
    id: 5, destination: 'Leh Ladakh', category: 'adventure', tag: 'Safety',
    title: 'Ladakh First Timer\'s Survival Guide',
    author: 'Vikram T.', date: 'Jun 2024', readTime: '7 min',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600',
    excerpt: 'Altitude sickness is real. Here\'s everything you need to know before your Ladakh trip — from acclimatization to permits.',
    tips: ['Spend 2 full days in Leh before any high-altitude excursion', 'Carry Diamox — consult your doctor before the trip', 'Pangong Lake is 5 hours from Leh — start at 5am'],
    gem: 'Tso Moriri Lake — less crowded than Pangong, equally stunning, and closer to the Tibetan border',
  },
  {
    id: 6, destination: 'Rishikesh', category: 'adventure', tag: 'Budget',
    title: 'Rishikesh on ₹1500/Day: The Complete Budget Guide',
    author: 'Sneha P.', date: 'Mar 2025', readTime: '5 min',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600',
    excerpt: 'Yoga, rafting, bungee, and the Ganges — all without breaking the bank. Here\'s how to do Rishikesh on a shoestring.',
    tips: ['Stay in Tapovan area — cheaper and quieter than Laxman Jhula', 'Book rafting directly with operators, not hotels', 'Ganga Aarti at Triveni Ghat is free and more authentic than Parmarth'],
    gem: 'Neer Garh Waterfall — 30 min trek, crystal clear water, and almost no tourists on weekdays',
  },
];

const CATEGORIES = ['All', 'beach', 'mountain', 'city', 'heritage', 'adventure'];
const TAGS = ['All', 'Hidden Gem', 'Travel Tip', 'Local Tips', 'Itinerary', 'Safety', 'Budget'];

export default function Blog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [tag, setTag] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = BLOG_POSTS.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.destination.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || p.category === category;
    const matchTag = tag === 'All' || p.tag === tag;
    return matchSearch && matchCat && matchTag;
  });

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />

      <div className="pt-32 pb-16 bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-pink-900/40 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-10 text-9xl opacity-5">✍️</div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">Travel Blog & Tips</h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-8">Real stories, hidden gems, and local tips from fellow travelers across India.</p>
          <div className="glass max-w-xl mx-auto rounded-full p-2 flex">
            <FaSearch className="text-slate-400 ml-4 my-auto" />
            <input type="text" placeholder="Search destinations or topics..." className="flex-1 bg-transparent border-none outline-none px-4 text-white placeholder:text-slate-500"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <span className="text-slate-400 text-sm my-auto flex items-center gap-1"><FaTag /> Category:</span>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${category === c ? 'bg-indigo-600 text-white' : 'glass text-slate-300 hover:text-white'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mb-8">
          <span className="text-slate-400 text-sm my-auto flex items-center gap-1"><FaLightbulb /> Tag:</span>
          {TAGS.map(t => (
            <button key={t} onClick={() => setTag(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${tag === t ? 'bg-purple-600 text-white' : 'glass text-slate-300 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post, i) => (
            <div key={post.id} className="card-glass p-0 overflow-hidden animate-fade-in-up hover-lift" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="relative h-48 overflow-hidden">
                <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="glass px-2 py-1 rounded-full text-xs font-bold text-slate-200 capitalize">{post.category}</span>
                  <span className="bg-purple-600/80 px-2 py-1 rounded-full text-xs font-bold text-white">{post.tag}</span>
                </div>
                <div className="absolute bottom-3 left-3 flex items-center gap-1 text-slate-300 text-xs">
                  <FaMapMarkerAlt className="text-blue-400" /> {post.destination}
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-bold text-white text-lg mb-2 leading-tight">{post.title}</h3>
                <p className="text-slate-400 text-sm mb-3 line-clamp-2">{post.excerpt}</p>
                <div className="flex justify-between items-center text-xs text-slate-500 mb-4">
                  <span>By {post.author}</span>
                  <span>{post.date} · {post.readTime} read</span>
                </div>

                <button onClick={() => setExpanded(expanded === post.id ? null : post.id)}
                  className="w-full btn-glass text-sm py-2 transition-all">
                  {expanded === post.id ? 'Show Less ↑' : 'Read Tips & Hidden Gems ↓'}
                </button>

                {expanded === post.id && (
                  <div className="mt-4 space-y-4 animate-fade-in-up">
                    <div className="glass rounded-xl p-4">
                      <h4 className="text-sm font-bold text-blue-400 mb-2 flex items-center gap-2"><FaLightbulb /> Local Tips</h4>
                      <ul className="space-y-1">
                        {post.tips.map((tip, j) => (
                          <li key={j} className="text-slate-300 text-xs flex gap-2">
                            <span className="text-emerald-400 mt-0.5">•</span> {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="glass rounded-xl p-4 border border-purple-500/30">
                      <h4 className="text-sm font-bold text-purple-400 mb-2 flex items-center gap-2"><FaGem /> Hidden Gem</h4>
                      <p className="text-slate-300 text-xs">{post.gem}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 card-glass">
            <span className="text-5xl mb-4 block">✍️</span>
            <h3 className="text-2xl font-bold text-white mb-2">No posts found</h3>
            <p className="text-slate-400">Try different filters or search terms.</p>
          </div>
        )}
      </div>
    </div>
  );
}
