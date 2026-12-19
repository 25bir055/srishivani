export async function sendEmailReceipt({ email, orderNo, items, total, shippingAddress, isGiftWrapped, giftMessage }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const itemsList = (items || []).map(i => `<li>${i.name || 'Product'} x ${i.quantity} - ₹${(i.price * i.quantity).toLocaleString('en-IN')}</li>`).join('');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
      <h2 style="color: #7b1113; text-align: center;">Shivani Silks - Order Receipt</h2>
      <p>Thank you for shopping with Shivani Silks!</p>
      <p><strong>Order Number:</strong> #${orderNo}</p>
      <p><strong>Total Amount:</strong> ₹${(total || 0).toLocaleString('en-IN')}</p>
      ${isGiftWrapped ? `<p style="color: #b45309; background: #fef3c7; padding: 8px; border-radius: 4px;"><strong>🎁 Gift Wrapped</strong>${giftMessage ? `<br/><em>"${giftMessage}"</em>` : ''}</p>` : ''}
      <h3>Order Items:</h3>
      <ul>${itemsList}</ul>
      <h3>Shipping Address:</h3>
      <p>${shippingAddress?.street || ''}, ${shippingAddress?.city || ''}, ${shippingAddress?.state || ''} - ${shippingAddress?.zipCode || ''}</p>
      <hr/>
      <p style="font-size: 12px; color: #666; text-align: center;">Shivani Silks - Authentic Handloom Sarees</p>
    </div>
  `;

  if (!host || !user || !pass) {
    console.log(`[Email Simulator] Sent to: ${email} | Order #${orderNo} | Total: ₹${total}`);
    return { success: true, simulated: true };
  }

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass }
    });

    await transporter.sendMail({
      from: `"Shivani Silks" <${user}>`,
      to: email,
      subject: `Order Confirmation #${orderNo} - Shivani Silks`,
      html
    });
    return { success: true };
  } catch (err) {
    console.error('Email sending error:', err.message);
    return { success: false, error: err.message };
  }
}

export async function sendOrderStatusEmail({ email, orderNo, status, trackingNo, carrier }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
      <h2 style="color: #7b1113; text-align: center;">Shivani Silks - Order Status Update</h2>
      <p>Your Order <strong>#${orderNo}</strong> status has been updated to: <span style="font-size: 18px; color: #b45309; font-weight: bold;">${status}</span></p>
      ${trackingNo ? `<p><strong>Courier:</strong> ${carrier || 'Delhivery'}<br/><strong>AWB Tracking No:</strong> ${trackingNo}</p>` : ''}
      <p><a href="http://localhost:3000/track?order=${orderNo}" style="display: inline-block; background: #7b1113; color: #fff; padding: 10px 18px; border-radius: 4px; text-decoration: none;">Track Order Status</a></p>
    </div>
  `;

  if (!host || !user || !pass) {
    console.log(`[Email Simulator] Status Update to: ${email} | Order #${orderNo} -> ${status}`);
    return { success: true, simulated: true };
  }

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass }
    });

    await transporter.sendMail({
      from: `"Shivani Silks" <${user}>`,
      to: email,
      subject: `Update on Order #${orderNo} - ${status}`,
      html
    });
    return { success: true };
  } catch (err) {
    console.error('Status Email sending error:', err.message);
    return { success: false, error: err.message };
  }
}
