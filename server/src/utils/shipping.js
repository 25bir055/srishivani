import { randomBytes } from 'node:crypto';

export function generateAWBTrackingNumber(carrier = 'Delhivery') {
  const prefix = carrier.toUpperCase().substring(0, 3);
  const num = randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}${num}`;
}

export function getCarrierTrackingUrl(carrier, trackingNo) {
  if (!trackingNo) return null;
  const c = (carrier || 'Delhivery').toLowerCase();
  if (c.includes('delhivery')) return `https://www.delhivery.com/track/package/${trackingNo}`;
  if (c.includes('bluedart') || c.includes('blue dart')) return `https://www.bluedart.com/tracking?awb=${trackingNo}`;
  if (c.includes('shiprocket')) return `https://shiprocket.co/tracking/${trackingNo}`;
  return `https://www.google.com/search?q=${encodeURIComponent(carrier + ' tracking ' + trackingNo)}`;
}
