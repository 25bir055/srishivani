'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Address {
  id: string;
  name: string;
  phone: string;
  line: string;
  city: string;
  state: string;
  pin: string;
  isDefault?: boolean;
}

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'orders' | 'settings'>('profile');
  const [userProfile, setUserProfile] = useState({
    name: 'Customer',
    phone: '',
    email: '',
    preferredLang: 'English'
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({ name: '', phone: '', line: '', city: 'Chennai', state: 'Tamil Nadu', pin: '600001' });

  useEffect(() => {
    // Load local addresses & profile settings
    const savedAddrs = localStorage.getItem('ss_saved_addresses');
    if (savedAddrs) {
      try { setAddresses(JSON.parse(savedAddrs)); } catch {}
    } else {
      setAddresses([
        { id: '1', name: 'Lakshmi Narayan', phone: '9876543210', line: '42 Silk Board Lane', city: 'Chennai', state: 'Tamil Nadu', pin: '600001', isDefault: true }
      ]);
    }

    const savedProf = localStorage.getItem('ss_customer_profile');
    if (savedProf) {
      try { setUserProfile(JSON.parse(savedProf)); } catch {}
    }
  }, []);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('ss_customer_profile', JSON.stringify(userProfile));
    alert('Profile updated successfully!');
  };

  const addAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const item: Address = { ...newAddr, id: Date.now().toString() };
    const updated = [...addresses, item];
    setAddresses(updated);
    localStorage.setItem('ss_saved_addresses', JSON.stringify(updated));
    setShowAddressModal(false);
    setNewAddr({ name: '', phone: '', line: '', city: 'Chennai', state: 'Tamil Nadu', pin: '600001' });
  };

  const deleteAddress = (id: string) => {
    const updated = addresses.filter(a => a.id !== id);
    setAddresses(updated);
    localStorage.setItem('ss_saved_addresses', JSON.stringify(updated));
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
      <div className="mb-6 border-b border-stone-200 pb-4">
        <h1 className="text-3xl font-serif text-plum">My Account</h1>
        <p className="text-sm text-stone-600 mt-1">Manage your profile, delivery addresses, and order history</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
        {/* Account Sidebar Navigation */}
        <aside className="space-y-1 bg-white border border-stone-200 rounded-lg p-3 h-fit text-sm">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-2.5 rounded font-medium ${activeTab === 'profile' ? 'bg-plum text-white' : 'hover:bg-stone-100 text-stone-700'}`}
          >
            👤 My Profile
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full text-left px-4 py-2.5 rounded font-medium ${activeTab === 'addresses' ? 'bg-plum text-white' : 'hover:bg-stone-100 text-stone-700'}`}
          >
            📍 Saved Addresses
          </button>
          <Link
            href="/track"
            className="block w-full text-left px-4 py-2.5 rounded font-medium hover:bg-stone-100 text-stone-700"
          >
            📦 Track Orders
          </Link>
          <Link
            href="/wishlist"
            className="block w-full text-left px-4 py-2.5 rounded font-medium hover:bg-stone-100 text-stone-700"
          >
            ❤️ My Wishlist
          </Link>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left px-4 py-2.5 rounded font-medium ${activeTab === 'settings' ? 'bg-plum text-white' : 'hover:bg-stone-100 text-stone-700'}`}
          >
            ⚙️ Account Settings
          </button>
        </aside>

        {/* Tab Contents */}
        <section className="bg-white border border-stone-200 rounded-lg p-6 shadow-sm">
          {/* 1. Profile Tab */}
          {activeTab === 'profile' && (
            <form onSubmit={saveProfile} className="space-y-4 max-w-lg text-sm">
              <h2 className="text-xl font-bold text-plum mb-4">Personal Details</h2>
              <div>
                <label className="block font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={userProfile.name}
                  onChange={e => setUserProfile({ ...userProfile, name: e.target.value })}
                  className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={userProfile.phone}
                  onChange={e => setUserProfile({ ...userProfile, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  value={userProfile.email}
                  onChange={e => setUserProfile({ ...userProfile, email: e.target.value })}
                  placeholder="customer@shivanisilks.com"
                  className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Preferred Language</label>
                <select
                  value={userProfile.preferredLang}
                  onChange={e => setUserProfile({ ...userProfile, preferredLang: e.target.value })}
                  className="w-full border border-stone-300 rounded p-2.5 outline-none focus:border-plum"
                >
                  <option value="English">English</option>
                  <option value="Tamil">தமிழ் (Tamil)</option>
                  <option value="Hindi">हिंदी (Hindi)</option>
                </select>
              </div>
              <button type="submit" className="bg-plum text-white px-6 py-2.5 rounded font-semibold text-xs tracking-wider">
                SAVE PROFILE
              </button>
            </form>
          )}

          {/* 2. Addresses Tab */}
          {activeTab === 'addresses' && (
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-plum">Delivery Addresses</h2>
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="bg-gold text-stone-900 px-4 py-2 rounded text-xs font-bold tracking-wider hover:bg-gold/90"
                >
                  + ADD NEW ADDRESS
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map(a => (
                  <div key={a.id} className="border border-stone-200 rounded-lg p-4 bg-stone-50/50 space-y-1 relative">
                    {a.isDefault && <span className="text-[10px] uppercase font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Default Address</span>}
                    <h3 className="font-bold text-stone-900">{a.name}</h3>
                    <p className="text-stone-600 text-xs">{a.line}, {a.city}, {a.state} - {a.pin}</p>
                    <p className="text-stone-600 text-xs">Phone: {a.phone}</p>
                    <div className="pt-2 flex space-x-3 text-xs">
                      <button onClick={() => deleteAddress(a.id)} className="text-rose-700 underline font-medium">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-4 max-w-md text-sm">
              <h2 className="text-xl font-bold text-plum mb-4">Account Settings</h2>
              <div className="p-4 bg-stone-50 border border-stone-200 rounded space-y-2">
                <p className="font-semibold text-stone-800">Security & Privacy</p>
                <p className="text-xs text-stone-600">Your information is protected with SSL encryption and secure session handling.</p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-xl p-6 shadow-xl space-y-4 text-sm">
            <div className="flex justify-between items-center border-b border-stone-200 pb-3">
              <h3 className="font-bold text-plum text-lg">Add New Delivery Address</h3>
              <button onClick={() => setShowAddressModal(false)} className="text-stone-400 hover:text-stone-700 font-bold">✕</button>
            </div>
            <form onSubmit={addAddress} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input required type="text" value={newAddr.name} onChange={e => setNewAddr({...newAddr, name: e.target.value})} className="w-full border border-stone-300 p-2 rounded outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile Phone (10 digits) *</label>
                <input required type="tel" value={newAddr.phone} onChange={e => setNewAddr({...newAddr, phone: e.target.value})} className="w-full border border-stone-300 p-2 rounded outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Street Address / House No *</label>
                <input required type="text" value={newAddr.line} onChange={e => setNewAddr({...newAddr, line: e.target.value})} className="w-full border border-stone-300 p-2 rounded outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">City *</label>
                  <input required type="text" value={newAddr.city} onChange={e => setNewAddr({...newAddr, city: e.target.value})} className="w-full border border-stone-300 p-2 rounded outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">PIN Code *</label>
                  <input required type="text" value={newAddr.pin} onChange={e => setNewAddr({...newAddr, pin: e.target.value})} className="w-full border border-stone-300 p-2 rounded outline-none" />
                </div>
              </div>
              <button type="submit" className="w-full bg-plum text-white py-2.5 rounded font-bold text-xs tracking-wider">
                SAVE ADDRESS
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
