import { Router } from 'express';
import { CustomRequest } from '../models/CustomRequest.js';
import { sendWhatsAppNotification } from '../utils/whatsapp.js';
import { sendCustomRequestEmail } from '../utils/email.js';

export const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, sareeType, colorPreference, designNotes, imageUrl } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: 'Name and Phone number are required' });
    }

    const doc = await CustomRequest.create({
      name,
      phone,
      email: email || '',
      sareeType: sareeType || 'Silk Saree',
      colorPreference: colorPreference || '',
      designNotes: designNotes || '',
      imageUrl: imageUrl || '',
      status: 'Pending'
    });

    // 1. Send WhatsApp Notification to Customer
    sendWhatsAppNotification({
      phone,
      message: `Hello ${name}! We have received your custom saree design request at Shivani Silks. Our team will contact you shortly on ${phone}. Request ID: ${doc.id}`,
      orderNo: doc.id,
      status: 'Custom Request Received'
    }).catch(() => {});

    // 2. Send Admin Email Notification (and customer confirmation if email provided)
    sendCustomRequestEmail({
      customerName: name,
      phone,
      customerEmail: email,
      sareeType,
      colorPreference,
      designNotes,
      imageUrl,
      requestId: doc.id
    }).catch(() => {});

    res.status(201).json({ message: 'Custom saree request submitted successfully!', request: doc });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const requests = await CustomRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    next(err);
  }
});
