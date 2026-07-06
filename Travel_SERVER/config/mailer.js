import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendLoginEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Login Alert – VoyAIger',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background:#0f172a; color:#fff; border-radius:12px;">
        <h2 style="color: #6366f1;">VoyAIger ✈️</h2>
        <p>Hi ${name},</p>
        <p>You have successfully logged into your VoyAIger account.</p>
        <p>If this wasn't you, please secure your account immediately.</p>
        <br><p>Happy Travels!</p>
        <p><strong>Team VoyAIger</strong></p>
      </div>
    `
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.log('Login email error:', err.message);
  }
};

export const sendBookingConfirmationEmail = async (email, name, booking) => {
  const details = booking.bookingDetails || {};
  const detailRows = Object.entries(details)
    .filter(([k, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#94a3b8;text-transform:capitalize;">${k.replace(/([A-Z])/g, ' $1')}</td><td style="padding:6px 12px;color:#fff;font-weight:bold;">${v}</td></tr>`)
    .join('');

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Booking Confirmed! ${booking.bookingId} – VoyAIger`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #fff; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #3b82f6, #6366f1); padding: 32px; text-align: center;">
          <h1 style="margin:0; font-size:28px;">✈️ VoyAIger</h1>
          <p style="margin:8px 0 0; opacity:0.9;">Booking Confirmation</p>
        </div>
        <div style="padding: 32px;">
          <h2 style="color:#10b981; margin-top:0;">🎉 Booking Confirmed!</h2>
          <p>Hi <strong>${name}</strong>, your <strong>${booking.bookingType}</strong> booking is confirmed.</p>
          
          <div style="background:#1e293b; border-radius:12px; padding:20px; margin:20px 0;">
            <p style="margin:0 0 12px; color:#94a3b8; font-size:12px; text-transform:uppercase; letter-spacing:1px;">Booking Reference</p>
            <p style="margin:0; font-size:24px; font-weight:bold; color:#6366f1;">${booking.bookingId}</p>
          </div>

          <table style="width:100%; border-collapse:collapse; background:#1e293b; border-radius:12px; overflow:hidden;">
            <tr style="background:#334155;">
              <th style="padding:10px 12px; text-align:left; color:#94a3b8; font-size:12px; text-transform:uppercase;">Detail</th>
              <th style="padding:10px 12px; text-align:left; color:#94a3b8; font-size:12px; text-transform:uppercase;">Info</th>
            </tr>
            ${detailRows}
            <tr>
              <td style="padding:10px 12px; color:#94a3b8;">Amount Paid</td>
              <td style="padding:10px 12px; color:#10b981; font-weight:bold; font-size:18px;">₹${booking.amount?.toLocaleString('en-IN')}</td>
            </tr>
          </table>

          <div style="margin-top:24px; padding:16px; background:#1e293b; border-radius:12px; border-left:4px solid #6366f1;">
            <p style="margin:0; color:#94a3b8; font-size:13px;">Passenger: <strong style="color:#fff;">${booking.passengerDetails?.name}</strong> | Phone: <strong style="color:#fff;">${booking.passengerDetails?.phone}</strong></p>
          </div>

          <p style="margin-top:24px; color:#64748b; font-size:13px;">Please carry a valid ID along with this booking reference. Have a wonderful trip!</p>
          <p style="color:#6366f1; font-weight:bold;">Team VoyAIger ✈️</p>
        </div>
      </div>
    `
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log('Booking confirmation email sent to', email);
  } catch (err) {
    console.log('Booking email error:', err.message);
  }
};
