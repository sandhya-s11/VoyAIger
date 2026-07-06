import { useState } from 'react';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { FaUsers, FaRupeeSign, FaPlus, FaTrash, FaCalculator, FaDownload } from 'react-icons/fa';
import jsPDF from 'jspdf';

export default function CostSplitter() {
  const [tripName, setTripName] = useState('');
  const [travelers, setTravelers] = useState([{ name: '', paid: 0 }]);
  const [expenses, setExpenses] = useState([{ description: '', amount: 0, paidBy: 0 }]);
  const [result, setResult] = useState(null);

  const addTraveler = () => setTravelers([...travelers, { name: '', paid: 0 }]);
  const removeTraveler = (i) => setTravelers(travelers.filter((_, idx) => idx !== i));
  const updateTraveler = (i, field, val) => {
    const t = [...travelers]; t[i][field] = val; setTravelers(t);
  };

  const addExpense = () => setExpenses([...expenses, { description: '', amount: 0, paidBy: 0 }]);
  const removeExpense = (i) => setExpenses(expenses.filter((_, idx) => idx !== i));
  const updateExpense = (i, field, val) => {
    const e = [...expenses]; e[i][field] = val; setExpenses(e);
  };

  const calculate = () => {
    if (travelers.some(t => !t.name.trim())) { toast.error('Fill all traveler names'); return; }
    if (expenses.some(e => !e.description.trim() || e.amount <= 0)) { toast.error('Fill all expense details'); return; }

    const total = expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
    const perPerson = total / travelers.length;

    const balances = travelers.map((t, i) => {
      const paid = expenses.filter(e => parseInt(e.paidBy) === i).reduce((s, e) => s + parseFloat(e.amount || 0), 0);
      return { name: t.name, paid, owes: perPerson - paid };
    });

    const settlements = [];
    const debtors = balances.filter(b => b.owes > 0).map(b => ({ ...b }));
    const creditors = balances.filter(b => b.owes < 0).map(b => ({ ...b, owes: -b.owes }));

    let d = 0, c = 0;
    while (d < debtors.length && c < creditors.length) {
      const amount = Math.min(debtors[d].owes, creditors[c].owes);
      if (amount > 0.01) settlements.push({ from: debtors[d].name, to: creditors[c].name, amount: Math.round(amount) });
      debtors[d].owes -= amount;
      creditors[c].owes -= amount;
      if (debtors[d].owes < 0.01) d++;
      if (creditors[c].owes < 0.01) c++;
    }

    setResult({ total, perPerson, balances, settlements });
  };

  const downloadPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18); doc.setFont('helvetica', 'bold');
    doc.text('VoyAIger — Trip Cost Splitter', 15, 22);
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(13); doc.text(`Trip: ${tripName || 'My Trip'}`, 15, 48);
    doc.setFontSize(11); doc.setFont('helvetica', 'normal');
    doc.text(`Total: Rs.${result.total.toLocaleString('en-IN')}   Per Person: Rs.${Math.round(result.perPerson).toLocaleString('en-IN')}`, 15, 58);
    doc.setFont('helvetica', 'bold'); doc.text('Individual Breakdown:', 15, 72);
    doc.setFont('helvetica', 'normal');
    result.balances.forEach((b, i) => {
      doc.text(`${b.name}: Paid Rs.${Math.round(b.paid).toLocaleString('en-IN')} — ${b.owes > 0 ? `Owes Rs.${Math.round(b.owes).toLocaleString('en-IN')}` : `Gets back Rs.${Math.round(-b.owes).toLocaleString('en-IN')}`}`, 15, 82 + i * 8);
    });
    const offset = 82 + result.balances.length * 8 + 10;
    doc.setFont('helvetica', 'bold'); doc.text('Settlements:', 15, offset);
    doc.setFont('helvetica', 'normal');
    result.settlements.forEach((s, i) => {
      doc.text(`${s.from} → ${s.to}: Rs.${s.amount.toLocaleString('en-IN')}`, 15, offset + 10 + i * 8);
    });
    doc.save(`VoyAIger_Split_${tripName || 'Trip'}.pdf`);
  };

  return (
    <div className="min-h-screen gradient-dark pb-20">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-28">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-white flex items-center justify-center gap-3"><FaCalculator className="text-blue-400" /> Trip Cost Splitter</h1>
          <p className="text-slate-400 mt-2">Split group travel expenses fairly among travelers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Travelers */}
          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><FaUsers className="text-purple-400" /> Travelers</h2>
            <input type="text" placeholder="Trip name (e.g. Goa 2025)" className="input-glass mb-4"
              value={tripName} onChange={e => setTripName(e.target.value)} />
            <div className="space-y-3">
              {travelers.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <input type="text" placeholder={`Traveler ${i + 1} name`} className="input-glass flex-1"
                    value={t.name} onChange={e => updateTraveler(i, 'name', e.target.value)} />
                  {travelers.length > 1 && (
                    <button onClick={() => removeTraveler(i)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"><FaTrash /></button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={addTraveler} className="mt-3 w-full btn-glass flex items-center justify-center gap-2 text-sm py-2">
              <FaPlus /> Add Traveler
            </button>
          </div>

          {/* Expenses */}
          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><FaRupeeSign className="text-emerald-400" /> Expenses</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {expenses.map((e, i) => (
                <div key={i} className="glass rounded-xl p-3 space-y-2">
                  <div className="flex gap-2">
                    <input type="text" placeholder="Description" className="input-glass flex-1 text-sm py-2"
                      value={e.description} onChange={ev => updateExpense(i, 'description', ev.target.value)} />
                    <button onClick={() => removeExpense(i)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"><FaTrash /></button>
                  </div>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Amount ₹" className="input-glass flex-1 text-sm py-2"
                      value={e.amount || ''} onChange={ev => updateExpense(i, 'amount', ev.target.value)} />
                    <select className="input-glass flex-1 text-sm py-2"
                      value={e.paidBy} onChange={ev => updateExpense(i, 'paidBy', ev.target.value)}>
                      {travelers.map((t, ti) => <option key={ti} value={ti}>{t.name || `Traveler ${ti + 1}`}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={addExpense} className="mt-3 w-full btn-glass flex items-center justify-center gap-2 text-sm py-2">
              <FaPlus /> Add Expense
            </button>
          </div>
        </div>

        <button onClick={calculate} className="w-full btn-primary py-4 text-lg font-bold flex items-center justify-center gap-2 mb-8">
          <FaCalculator /> Calculate Split
        </button>

        {result && (
          <div className="glass-strong rounded-2xl p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Split Results</h2>
              <button onClick={downloadPDF} className="btn-glass flex items-center gap-2 text-sm px-4 py-2">
                <FaDownload /> Download PDF
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="glass rounded-xl p-4 text-center">
                <p className="text-slate-400 text-sm">Total Expenses</p>
                <p className="text-2xl font-bold text-white">₹{result.total.toLocaleString('en-IN')}</p>
              </div>
              <div className="glass rounded-xl p-4 text-center">
                <p className="text-slate-400 text-sm">Per Person</p>
                <p className="text-2xl font-bold text-emerald-400">₹{Math.round(result.perPerson).toLocaleString('en-IN')}</p>
              </div>
            </div>

            <h3 className="font-bold text-white mb-3">Individual Breakdown</h3>
            <div className="space-y-2 mb-6">
              {result.balances.map((b, i) => (
                <div key={i} className="flex justify-between items-center glass rounded-xl p-3">
                  <span className="font-semibold text-white">{b.name}</span>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Paid ₹{Math.round(b.paid).toLocaleString('en-IN')}</p>
                    <p className={`font-bold text-sm ${b.owes > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {b.owes > 0 ? `Owes ₹${Math.round(b.owes).toLocaleString('en-IN')}` : `Gets back ₹${Math.round(-b.owes).toLocaleString('en-IN')}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {result.settlements.length > 0 && (
              <>
                <h3 className="font-bold text-white mb-3">Settlements</h3>
                <div className="space-y-2">
                  {result.settlements.map((s, i) => (
                    <div key={i} className="flex items-center justify-between glass rounded-xl p-3">
                      <span className="text-red-400 font-semibold">{s.from}</span>
                      <span className="text-slate-400 text-sm">pays ₹{s.amount.toLocaleString('en-IN')} to</span>
                      <span className="text-emerald-400 font-semibold">{s.to}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
