export async function sendWhatsAppNotification({ phone, message, orderNo, status }) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  const content = message || `Hello! Your Shivani Silks Order #${orderNo} status is now: *${status}*. Track your order at http://localhost:3000/track?order=${orderNo}`;

  if (!token || !phoneId) {
    console.log(`[WhatsApp Notification Simulator] To: ${phone} | Message: ${content}`);
    return { success: true, simulated: true };
  }

  try {
    const formattedPhone = phone.replace(/[^0-9]/g, '');
    const recipient = formattedPhone.length === 10 ? `91${formattedPhone}` : formattedPhone;

    const res = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { body: content }
      })
    });
    const data = await res.json();
    return { success: res.ok, data };
  } catch (err) {
    console.error('WhatsApp notification error:', err.message);
    return { success: false, error: err.message };
  }
}
