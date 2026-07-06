import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaTimes, FaUser, FaEnvelope, FaPhone, FaCheckCircle, FaCreditCard, FaMobileAlt, FaQrcode, FaLock, FaSpinner, FaDownload } from 'react-icons/fa';
import jsPDF from 'jspdf';

export default function BookingModal({ item, bookingType, onClose }) {
  const [step, setStep] = useState(1);
  const [passenger, setPassenger] = useState({ name: '', email: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invoiceId, setInvoiceId] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleProceedToPayment = () => {
    if (!passenger.name || !passenger.email || !passenger.phone) {
      toast.error('Please fill all passenger details');
      return;
    }
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }
    setStep(2);
  };

  const generatePDFInvoice = (invId) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("VoyAIger", 15, 25);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("INVOICE", pageWidth - 35, 25);
    
    // Invoice Details
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Invoice ID: ${invId}`, 15, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 15, 62);
    doc.text(`Status: PAID`, 15, 69);
    
    // Customer Details
    doc.setFont("helvetica", "bold");
    doc.text("Billed To:", pageWidth - 80, 55);
    doc.setFont("helvetica", "normal");
    doc.text(passenger.name, pageWidth - 80, 62);
    doc.text(passenger.email, pageWidth - 80, 69);
    doc.text(passenger.phone, pageWidth - 80, 76);

    // Line Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 85, pageWidth - 15, 85);

    // Booking Item
    doc.setFont("helvetica", "bold");
    doc.text("Booking Description", 15, 95);
    doc.text("Amount", pageWidth - 45, 95);
    
    doc.setFont("helvetica", "normal");
    doc.text(item.name, 15, 105);
    doc.text(`Type: ${bookingType.toUpperCase()}`, 15, 112);
    
    doc.setFont("helvetica", "bold");
    doc.text(`Rs. ${item.price.toLocaleString('en-IN')}`, pageWidth - 45, 105);

    // Line Divider
    doc.line(15, 125, pageWidth - 15, 125);
    
    // Total
    doc.setFontSize(14);
    doc.text("Total Paid:", pageWidth - 80, 140);
    doc.setTextColor(34, 197, 94); // emerald-500
    doc.text(`Rs. ${item.price.toLocaleString('en-IN')}`, pageWidth - 45, 140);
    
    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.text("Thank you for traveling with VoyAIger. Have a great trip!", 15, 280);
    
    doc.save(`VoyAIger_Invoice_${invId}.pdf`);
  };

  const handleConfirm = async () => {
    if (!passenger.name || !passenger.email || !passenger.phone) {
      toast.error('Please fill all passenger details');
      return;
    }
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    setLoading(true);
    // Simulate Payment Gateway processing delay
    setTimeout(async () => {
      try {
        const newInvoiceId = `INV-${Date.now().toString().slice(-6)}`;
        const res = await bookingAPI.create({
          userId: user.id,
          bookingType,
          bookingDetails: item.details || {},
          amount: item.price,
          passengerDetails: passenger,
          invoiceId: newInvoiceId,
          paymentId: `pi_${Date.now()}`
        });
        setInvoiceId(newInvoiceId);
        setSuccess(true);
        toast.success(`Payment successful! Booking confirmed.`);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
        setStep(1);
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in-up">
      <div className="glass-strong rounded-2xl p-6 md:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <FaTimes size={18} />
        </button>

        {success ? (
          <div className="text-center py-6 animate-fade-in-up">
            <div className="w-20 h-20 mx-auto bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-4xl mb-6">
              <FaCheckCircle />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Payment Successful!</h2>
            <p className="text-slate-400 mb-6 mt-2 text-sm leading-relaxed">
              Your {bookingType} booking is confirmed. <br/>
              Transaction ID: <span className="font-mono text-white">{invoiceId}</span>
            </p>
            <div className="space-y-3">
              <button onClick={() => generatePDFInvoice(invoiceId)} className="w-full btn-primary flex justify-center items-center gap-2 py-4">
                <FaDownload /> Download PDF Invoice
              </button>
              <button onClick={() => { onClose(); navigate('/dashboard'); }} className="w-full btn-glass py-4">
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : step === 1 ? (
          <>
            <h2 className="text-2xl font-bold text-white mb-1">Confirm Booking</h2>
            <p className="text-slate-400 text-sm mb-6">Review details and complete your booking</p>

            {/* Booking Summary */}
            <div className="glass rounded-xl p-4 mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10" />
              <p className="font-bold text-lg text-white mb-2 relative z-10">{item.name}</p>
              {item.displayDetails && Object.entries(item.displayDetails).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm py-1 relative z-10">
                  <span className="text-slate-400">{key}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
              <div className="border-t border-white/10 mt-3 pt-3 flex justify-between items-center relative z-10">
                <span className="text-slate-400">Total Amount</span>
                <span className="text-2xl font-bold text-emerald-400">₹{item.price?.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Passenger Details */}
            <p className="text-sm font-semibold text-slate-300 mb-3">Passenger Details</p>
            <div className="space-y-3 mb-6">
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" placeholder="Full Name" className="input-glass pl-11"
                  value={passenger.name} onChange={(e) => setPassenger({...passenger, name: e.target.value})} />
              </div>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" placeholder="Email Address" className="input-glass pl-11"
                  value={passenger.email} onChange={(e) => setPassenger({...passenger, email: e.target.value})} />
              </div>
              <div className="relative">
                <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="tel" placeholder="Phone Number" className="input-glass pl-11"
                  value={passenger.phone} onChange={(e) => setPassenger({...passenger, phone: e.target.value})} />
              </div>
            </div>

            <button onClick={handleProceedToPayment} className="w-full btn-primary flex justify-center py-3">
              Proceed to Payment →
            </button>
          </>
        ) : (
          <div className="animate-slide-in">
            <button onClick={() => setStep(1)} className="text-xs text-blue-400 mb-4 hover:underline">← Back to Details</button>
            <h2 className="text-2xl font-bold text-white mb-1">Payment Gateway</h2>
            <p className="text-slate-400 text-sm mb-6 flex justify-between items-center">
              <span>Choose payment method</span>
              <span className="text-emerald-400 font-bold text-lg">₹{item.price?.toLocaleString('en-IN')}</span>
            </p>

            {/* Payment Tabs */}
            <div className="flex gap-2 mb-6">
              <button 
                onClick={() => setPaymentMethod('card')} 
                className={`flex-1 py-3 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'card' ? 'bg-blue-600 border-transparent text-white shadow-lg' : 'glass text-slate-400 border border-white/10 hover:bg-white/5'}`}>
                <FaCreditCard size={20} />
                <span className="text-xs font-medium">Card</span>
              </button>
              <button 
                onClick={() => setPaymentMethod('upi')} 
                className={`flex-1 py-3 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'upi' ? 'bg-purple-600 border-transparent text-white shadow-lg' : 'glass text-slate-400 border border-white/10 hover:bg-white/5'}`}>
                <FaQrcode size={20} />
                <span className="text-xs font-medium">UPI</span>
              </button>
            </div>

            {/* Payment Form View */}
            <div className="glass-strong rounded-xl p-5 mb-6">
              {paymentMethod === 'card' ? (
                <div className="space-y-4 animate-fade-in-up">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">Card Number</label>
                    <input type="text" placeholder="0000 0000 0000 0000" className="input-glass bg-black/20 font-mono tracking-wider" maxLength="19" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">Expiry</label>
                      <input type="text" placeholder="MM/YY" className="input-glass bg-black/20 font-mono" maxLength="5" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-2">CVV</label>
                      <div className="relative">
                        <input type="password" placeholder="•••" className="input-glass bg-black/20 font-mono pr-10" maxLength="3" />
                        <FaLock className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">Name on Card</label>
                    <input type="text" placeholder="JOHN DOE" className="input-glass bg-black/20 uppercase" />
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 animate-fade-in-up">
                  <div className="w-40 h-40 mx-auto bg-white p-3 rounded-xl mb-6">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=voyAIger@bank" alt="UPI QR" className="w-full h-full opacity-80" />
                  </div>
                  <p className="text-sm font-medium text-slate-300">Scan with GPay, PhonePe, or Paytm</p>
                  <p className="text-xs text-slate-500 mt-2">or enter UPI ID manually below</p>
                  <input type="text" placeholder="username@upi" className="input-glass bg-black/20 mt-4 text-center" />
                </div>
              )}
            </div>

            <button onClick={handleConfirm} disabled={loading} className="w-full btn-primary flex justify-center items-center gap-2 py-4 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
               {loading ? <FaSpinner className="animate-spin text-xl" /> : <><FaLock /> Pay ₹{item.price?.toLocaleString('en-IN')} Securely</>}
            </button>
            <p className="text-center text-[10px] text-slate-500 mt-4 uppercase tracking-wider flex justify-center gap-1"><FaLock className="mt-[-1px]"/> Guaranteed Safe & Secure Checkout</p>
          </div>
        )}
      </div>
    </div>
  );
}
