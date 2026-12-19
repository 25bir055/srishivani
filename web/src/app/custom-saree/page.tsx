'use client';

import { useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CustomSareePage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [sareeType, setSareeType] = useState('Kanchipuram Silk');
  const [colorPreference, setColorPreference] = useState('');
  const [designNotes, setDesignNotes] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim()) {
      setError('Name and Phone number are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, phone, email, sareeType, colorPreference, designNotes, imageUrl
        })
      });
      if (!res.ok) throw new Error('Failed to submit request');
      setSubmitted(true);
    } catch (err) {
      setError('Could not submit request. Please try again or chat with us on WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-plum">Custom Request Received!</h1>
        <p className="mt-2 text-stone-600">
          Thank you {name}! Our master weavers at Shivani Silks will review your design and contact you on <strong>{phone}</strong> shortly.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-6 inline-block bg-plum px-8 py-3 text-xs font-semibold tracking-wider text-white hover:bg-plum/90"
        >
          Submit Another Request
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif text-plum">Custom Saree & Color Matching</h1>
        <p className="mt-2 text-stone-600 text-sm">
          Have a specific saree design, custom zari border pattern, or color matching in mind? Share your details with our master weavers!
        </p>
      </div>

      {error && <div className="mb-4 rounded bg-red-50 p-3 text-xs text-red-600 border border-red-200">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Your Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Lakshmi Narayan"
              className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Mobile Number (WhatsApp) *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">Email Address (Optional)</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="lakshmi@example.com"
            className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Preferred Saree Fabric / Type</label>
            <select
              value={sareeType}
              onChange={e => setSareeType(e.target.value)}
              className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
            >
              <option value="Kanchipuram Silk">Kanchipuram Pure Zari Silk</option>
              <option value="Banarasi Katan Silk">Banarasi Katan Silk</option>
              <option value="Soft Silk">Soft Silk Party Wear</option>
              <option value="Tussar Silk">Royal Tussar Silk</option>
              <option value="Cotton / Linen">Handloom Cotton / Linen</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Color Preference</label>
            <input
              type="text"
              value={colorPreference}
              onChange={e => setColorPreference(e.target.value)}
              placeholder="e.g. Royal Blue with Gold Zari"
              className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">Design Photo URL (Optional)</label>
          <input
            type="url"
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            placeholder="Paste image URL (e.g. https://imgur.com/... or Google Drive link)"
            className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Design & Customization Notes</label>
          <textarea
            rows={3}
            value={designNotes}
            onChange={e => setDesignNotes(e.target.value)}
            placeholder="Describe your design, blouse pattern, border size, or specific requirements..."
            className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rose-900 py-3 font-semibold tracking-wider text-amber-200 hover:bg-rose-950 disabled:opacity-50 rounded"
        >
          {loading ? 'SUBMITTING REQUEST...' : 'SUBMIT CUSTOM REQUEST'}
        </button>
      </form>
    </main>
  );
}
