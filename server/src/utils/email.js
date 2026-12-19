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

export async function sendCustomRequestEmail({ customerName, phone, customerEmail, sareeType, colorPreference, designNotes, imageUrl, requestId }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const adminEmail = process.env.ADMIN_EMAIL || process.env.SEED_ADMIN_EMAIL || 'admin@example.com';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
      <h2 style="color: #7b1113; text-align: center;">New Custom Saree Design Request!</h2>
      <p><strong>Request ID:</strong> #${requestId}</p>
      <p><strong>Customer Name:</strong> ${customerName}</p>
      <p><strong>Phone (WhatsApp):</strong> ${phone}</p>
      <p><strong>Customer Email:</strong> ${customerEmail || 'Not provided'}</p>
      <p><strong>Saree Fabric/Type:</strong> ${sareeType}</p>
      <p><strong>Color Preference:</strong> ${colorPreference || 'N/A'}</p>
      <p><strong>Design Notes:</strong> ${designNotes || 'N/A'}</p>
      ${imageUrl ? `<p><strong>Design Photo Link:</strong> <a href="${imageUrl}" target="_blank">${imageUrl}</a></p>` : ''}
      <hr/>
      <p style="font-size: 12px; color: #666; text-align: center;">Shivani Silks Admin Notification System</p>
    </div>
  `;

  if (!host || !user || !pass) {
    console.log(`[Email Simulator] Custom Saree Request notification sent to Admin Email: ${adminEmail} | Customer: ${customerName} (${phone})`);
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

    // 1. Send Notification Email to Store Admin
    await transporter.sendMail({
      from: `"Shivani Silks System" <${user}>`,
      to: adminEmail,
      subject: `New Custom Saree Design Request from ${customerName}`,
      html
    });

    // 2. Send Confirmation Email to Customer (if provided)
    if (customerEmail) {
      await transporter.sendMail({
        from: `"Shivani Silks" <${user}>`,
        to: customerEmail,
        subject: `We received your Custom Saree Request - Shivani Silks`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
            <h2 style="color: #7b1113;">Hello ${customerName},</h2>
            <p>Thank you for submitting your custom saree request at Shivani Silks!</p>
            <p><strong>Request ID:</strong> #${requestId}</p>
            <p>Our master weavers will review your saree design preferences and contact you on <strong>${phone}</strong> shortly.</p>
            <hr/>
            <p style="font-size: 12px; color: #666;">Shivani Silks - Elegance in Every Thread</p>
          </div>
        `
      });
    }

    return { success: true };
  } catch (err) {
    console.error('Custom Request Email sending error:', err.message);
    return { success: false, error: err.message };
  }
}
