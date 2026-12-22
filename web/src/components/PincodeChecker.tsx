'use client';

import { useState } from 'react';

export default function PincodeChecker() {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<{ checked: boolean; available: boolean; message: string } | null>(null);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pin.trim())) {
      setStatus({ checked: true, available: false, message: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }

    // Delivery estimation logic
    const isMajorCity = ['600', '560', '400', '110', '700', '500'].some(prefix => pin.startsWith(prefix));
    const etaDays = isMajorCity ? '3 to 5 weekdays' : '5 to 7 weekdays';

    setStatus({
      checked: true,
      available: true,
      message: `Delivery available for PIN ${pin}! Estimated delivery in ${etaDays}.`
    });
  };

  return (
    <div className="border border-stone-200 rounded-lg p-4 bg-stone-50/50 space-y-2 text-sm my-4">
      <span className="font-semibold text-plum flex items-center space-x-1">
        <span>🚚</span> <span>Check Delivery Pincode</span>
      </span>
      <form onSubmit={checkPincode} className="flex gap-2">
        <input
          type="text"
          maxLength={6}
          value={pin}
          onChange={e => setPin(e.target.value.replace(/[^0-9]/g, ''))}
          placeholder="Enter 6-digit PIN"
          className="flex-1 border border-stone-300 rounded px-3 py-1.5 text-xs outline-none focus:border-plum"
        />
        <button
          type="submit"
          className="bg-plum text-white px-4 py-1.5 rounded text-xs font-semibold hover:bg-plum/90"
        >
          Check
        </button>
      </form>
      {status?.checked && (
        <p className={`text-xs mt-1 ${status.available ? 'text-emerald-700 font-medium' : 'text-rose-600'}`}>
          {status.message}
        </p>
      )}
    </div>
  );
}
