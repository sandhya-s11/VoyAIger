import { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaMagic, FaSpinner, FaCheck, FaMapMarkerAlt, FaRegClock, FaUsers, FaDownload, FaLightbulb } from 'react-icons/fa';
import jsPDF from 'jspdf';

const PRIORITY_COLORS = { critical: 'text-red-400 border-red-500/30', high: 'text-orange-400 border-orange-500/30', medium: 'text-blue-400 border-blue-500/30' };
const PRIORITY_BG = { critical: 'bg-red-500/10', high: 'bg-orange-500/10', medium: 'bg-blue-500/10' };

export default function PackingList() {
  const [form, setForm] = useState({ destination: '', days: 5, category: 'city', weather: 'moderate', travelers: 1 });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState({});

  const generate = async (e) => {
    e.preventDefault();
    if (!form.destination) { toast.error('Enter a destination'); return; }
    setLoading(true);
    setChecked({});
    try {
      const res = await api.post('/packing/generate', form);
      setResult(res.data.data);
      toast.success('Packing list ready! 🎒');
    } catch {
      toast.error('Failed to generate packing list');
    }
    setLoading(false);
  };

  const toggleCheck = (sectionTitle, item) => {
    const key = `${sectionTitle}::${item}`;
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const totalItems = result ? result.sections.reduce((s, sec) => s + sec.items.length, 0) : 0;
  const checkedCount = Object.values(checked).filter(Boolean).length;

  const downloadPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18); doc.setFont('helvetica', 'bold');
    doc.text('VoyAIger — Packing List', 15, 22);
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(12);
    doc.text(`${result.destination} · ${result.days} Days · ${result.travelers} Traveler(s)`, 15, 45);
    let y = 58;
    result.sections.forEach(sec => {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
      doc.text(sec.title, 15, y); y += 7;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
      sec.items.forEach(item => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(`  ☐  ${item}`, 15, y); y += 6;
      });
      y += 4;
    });
    doc.save(`VoyAIger_PackingList_${result.destination}.pdf`);
  };

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      <div className="pt-32 pb-12 bg-gradient-to-r from-emerald-900/30 via-teal-900/30 to-cyan-900/30 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">🎒 AI Packing List</h1>
          <p className="text-lg text-slate-300">Tell us your trip details — AI generates a smart packing checklist tailored to your destination & duration.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <form onSubmit={generate} className="glass-strong rounded-2xl p-6 space-y-5 sticky top-24">
            <h2 className="text-xl font-bold text-white">Trip Details</h2>

            <div className="relative">
              <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
              <input type="text" placeholder="Destination (e.g. Goa)" className="input-glass pl-11"
                value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <FaRegClock className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 text-sm" />
                <input type="number" min="1" max="30" placeholder="Days" className="input-glass pl-9"
                  value={form.days} onChange={e => setForm({ ...form, days: e.target.value })} />
              </div>
              <div className="relative">
                <FaUsers className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 text-sm" />
                <input type="number" min="1" max="20" placeholder="Travelers" className="input-glass pl-9"
                  value={form.travelers} onChange={e => setForm({ ...form, travelers: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="text-sm text-slate-400 mb-2 block">Destination Type</label>
              <div className="grid grid-cols-2 gap-2">
                {['beach', 'mountain', 'city', 'heritage', 'adventure'].map(cat => (
                  <button key={cat} type="button" onClick={() => setForm({ ...form, category: cat })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition-all border ${form.category === cat ? 'bg-blue-600/20 border-blue-500 text-blue-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-slate-400 mb-2 block">Expected Weather</label>
              <select className="input-glass" value={form.weather} onChange={e => setForm({ ...form, weather: e.target.value })}>
                <option value="hot">Hot & Sunny</option>
                <option value="moderate">Moderate</option>
                <option value="cold">Cold</option>
                <option value="rainy">Rainy / Monsoon</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold flex items-center justify-center gap-2">
              {loading ? <><FaSpinner className="animate-spin" /> Generating...</> : <><FaMagic /> Generate List</>}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="lg:col-span-2">
          {result ? (
            <div className="space-y-4 animate-fade-in-up">
              {/* Header */}
              <div className="glass-strong rounded-2xl p-5 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">{result.destination} Packing List</h2>
                  <p className="text-slate-400 text-sm">{result.days} days · {result.travelers} traveler(s) · {result.category}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-400">{checkedCount}/{totalItems}</p>
                    <p className="text-xs text-slate-400">packed</p>
                  </div>
                  <button onClick={downloadPDF} className="btn-glass flex items-center gap-2 text-sm px-4 py-2">
                    <FaDownload /> PDF
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="glass rounded-xl p-3">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Packing Progress</span>
                  <span>{totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${totalItems > 0 ? (checkedCount / totalItems) * 100 : 0}%` }} />
                </div>
              </div>

              {/* Sections */}
              {result.sections.map((section, si) => (
                <div key={si} className={`glass-strong rounded-2xl p-5 border ${PRIORITY_COLORS[section.priority]}`}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-white">{section.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full font-bold capitalize ${PRIORITY_BG[section.priority]} ${PRIORITY_COLORS[section.priority]}`}>
                      {section.priority}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {section.items.map((item, ii) => {
                      const key = `${section.title}::${item}`;
                      const isChecked = checked[key];
                      return (
                        <button key={ii} onClick={() => toggleCheck(section.title, item)}
                          className={`flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${isChecked ? 'bg-emerald-500/10 border border-emerald-500/30' : 'glass hover:bg-white/5'}`}>
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${isChecked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'}`}>
                            {isChecked && <FaCheck className="text-white text-xs" />}
                          </div>
                          <span className={`text-sm ${isChecked ? 'line-through text-slate-500' : 'text-slate-300'}`}>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Tips */}
              <div className="glass-strong rounded-2xl p-5 border border-yellow-500/20">
                <h3 className="font-bold text-yellow-400 mb-3 flex items-center gap-2"><FaLightbulb /> AI Travel Tips</h3>
                <ul className="space-y-2">
                  {result.tips.map((tip, i) => (
                    <li key={i} className="flex gap-2 text-slate-300 text-sm">
                      <span className="text-yellow-400 mt-0.5">💡</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-10 text-center card-glass min-h-[400px]">
              <div className="text-6xl mb-6">🎒</div>
              <h3 className="text-2xl font-bold text-white mb-2">Ready to pack smart?</h3>
              <p className="text-slate-400 max-w-md">Fill in your trip details and let AI generate a complete, personalized packing checklist — with checkboxes and PDF export.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
