import { useState, useRef, useEffect } from 'react';
import { FaRobot, FaTimes, FaPaperPlane, FaComments } from 'react-icons/fa';

const BOT_RESPONSES = {
  greetings: ["Hello! 👋 I'm VoyAI, your travel assistant. How can I help you today?", "Ask me about destinations, booking tips, or trip planning!"],
  flights: "✈️ **Flight Booking Tips:**\n• Book 2-3 weeks early for best fares\n• Tuesdays & Wednesdays have cheapest flights\n• Use our Flights page to compare prices\n• Budget: Delhi→Goa from ₹3,200, Delhi→Mumbai from ₹3,800",
  hotels: "🏨 **Hotel Booking Tips:**\n• Check our Hotels page for verified stays\n• Look for properties with 4+ star ratings\n• Book directly for best cancellation policies\n• Budget stays from ₹1,500/night, luxury from ₹8,000/night",
  goa: "🏖️ **Goa Travel Guide:**\n• Best time: October to March\n• Budget: ₹5,000-₹25,000 for 3-5 days\n• Must visit: Baga Beach, Old Goa, Dudhsagar Falls\n• Try the AI Planner for a custom Goa itinerary!",
  manali: "🏔️ **Manali Travel Guide:**\n• Best time: March-June, Oct-Feb (snow)\n• Budget: ₹8,000-₹30,000 for 4-6 days\n• Must visit: Rohtang Pass, Solang Valley, Old Manali\n• Adventure: Paragliding, Rafting, Trekking",
  kerala: "🌴 **Kerala Travel Guide:**\n• Best time: September to March\n• Budget: ₹10,000-₹35,000 for 5-7 days\n• Must visit: Alleppey Backwaters, Munnar, Fort Kochi\n• Don't miss: Houseboat stay & Ayurvedic spa",
  budget: "💰 **Budget Travel Tips:**\n• Domestic trips: ₹5,000-₹15,000 per person\n• International budget: Bali ₹35K, Dubai ₹40K, Bangkok ₹25K\n• Book off-season for 30-50% savings\n• Use our AI Planner for budget-optimized trips!",
  planner: "🧠 **AI Trip Planner:**\nOur AI Planner creates personalized itineraries based on your:\n• Destination & number of days\n• Budget in ₹\n• Travel type (Solo/Couple/Family/Friends)\n\nGo to AI Planner page to generate your trip!",
  default: "I can help you with:\n• 🏖️ Destination info (try: 'goa', 'manali', 'kerala')\n• ✈️ Booking tips (try: 'flights', 'hotels')\n• 💰 Budget advice (try: 'budget')\n• 🧠 Trip planning (try: 'planner')\n\nJust type a keyword!"
};

function getBotReply(message) {
  const msg = message.toLowerCase().trim();
  if (msg.match(/hi|hello|hey|namaste/)) return BOT_RESPONSES.greetings[0] + '\n' + BOT_RESPONSES.greetings[1];
  if (msg.match(/flight|fly|airport|airline/)) return BOT_RESPONSES.flights;
  if (msg.match(/hotel|stay|room|accommodation/)) return BOT_RESPONSES.hotels;
  if (msg.match(/goa|beach/)) return BOT_RESPONSES.goa;
  if (msg.match(/manali|shimla|mountain|snow|hill/)) return BOT_RESPONSES.manali;
  if (msg.match(/kerala|backwater|munnar|kochi/)) return BOT_RESPONSES.kerala;
  if (msg.match(/budget|cheap|cost|price|afford/)) return BOT_RESPONSES.budget;
  if (msg.match(/plan|itinerary|suggest|recommend|ai/)) return BOT_RESPONSES.planner;
  if (msg.match(/thank|thanks|bye|ok/)) return "You're welcome! 😊 Have an amazing trip! Feel free to ask anything else.";
  return BOT_RESPONSES.default;
}

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! 👋 I'm VoyAI, your travel assistant. Ask me about destinations, flights, hotels, or trip planning!" }
  ]);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { from: 'user', text: userMsg }]);
    setInput('');

    setTimeout(() => {
      const reply = getBotReply(userMsg);
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
    }, 600);
  };

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full gradient-primary flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform animate-pulse-glow">
          <FaComments size={22} />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] h-[500px] glass-strong rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-fade-in-up">
          {/* Header */}
          <div className="gradient-primary px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
                <FaRobot className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">VoyAI Assistant</p>
                <p className="text-xs text-white/70">Online • Instant replies</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white">
              <FaTimes />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line ${
                  msg.from === 'user'
                    ? 'gradient-primary text-white rounded-br-md'
                    : 'glass text-slate-200 rounded-bl-md'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/10">
            <div className="flex gap-2">
              <input type="text" placeholder="Ask about travel..." className="input-glass flex-1 text-sm py-2.5"
                value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
              <button onClick={handleSend} className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white hover:scale-105 transition-transform">
                <FaPaperPlane size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
