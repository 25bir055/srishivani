'use client';

import { useState } from 'react';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const FAQS = [
  {
    keywords: ['order', 'track', 'டிராக்கிங்', 'ஸ்டேட்டஸ்', 'status', 'where'],
    replyEn: 'You can track your order instantly on our Track Order page (/track) by entering your SS Order Number and Mobile Number!',
    replyTa: 'உங்கள் SS ஆர்டர் எண் மற்றும் மொபைல் எண்ணை உள்ளிட்டு எங்கள் ஆர்டர் டிராக்கிங் பக்கத்தில் (/track) நேரலையாக நிலையை அறியலாம்!'
  },
  {
    keywords: ['delivery', 'time', 'shipping', 'நாட்கள்', 'டெலிவரி', 'எப்போ'],
    replyEn: 'We deliver across India within 5 to 7 weekdays excluding weekends and public holidays. Shipping is FREE on orders above ₹1,999!',
    replyTa: 'இந்தியாவில் 5 முதல் 7 நாட்களில் டெலிவரி செய்யப்படும். ₹1,999க்கு மேலான ஆர்டர்களுக்கு இலவச டெலிவரி!'
  },
  {
    keywords: ['payment', 'online', 'card', 'upi', ' razorpay', 'பணம்', 'பேமெண்ட்'],
    replyEn: 'We accept secure online payments via Razorpay (UPI, GPay, PhonePe, Credit/Debit cards, Net Banking).',
    replyTa: 'நாங்கள் Razorpay மூலம் ஆன்லைன் பேமெண்ட் (UPI, GPay, PhonePe, Credit/Debit Cards, Net Banking) ஏற்றுக்கொள்கிறோம்.'
  },
  {
    keywords: ['care', 'wash', 'silk', 'பராமரிப்பு', 'பட்டு', 'துவைக்க'],
    replyEn: 'Dry cleaning is recommended for pure silk and zari sarees. Store them wrapped in clean cotton fabric away from direct sunlight.',
    replyTa: 'பட்டுப் புடவைகளை டிரை கிளீனிங் (Dry Cleaning) செய்வது சிறந்தது. பருத்தி துணியில் சுற்றி வைப்பது புடவையின் ஆயுளைக் கூட்டும்.'
  },
  {
    keywords: ['custom', 'design', 'matching', 'விருப்பமான', 'டிசைன்'],
    replyEn: 'Looking for a custom saree design or color matching? Visit our Custom Saree page (/custom-saree) to upload your photo!',
    replyTa: 'உங்களுக்கு பிடித்த புடவை டிசைன் தேவைப்பட்டால், எங்கள் Custom Saree பக்கத்தில் (/custom-saree) புகைப்படத்தைப் பதிவேற்றவும்!'
  },
  {
    keywords: ['return', 'refund', 'exchange', 'திருப்பி', 'மாற்ற'],
    replyEn: 'We accept returns/exchanges for damaged or mismatched sarees within 7 days of delivery with an unboxing video.',
    replyTa: 'பொருட்கள் சேதமடைந்திருந்தாலோ அல்லது தவறாக அனுப்பப்பட்டிருந்தாலோ 7 நாட்களுக்குள் மாற்றித் தரப்படும்.'
  }
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ta'>('ta');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: lang === 'ta'
        ? 'வணக்கம்! சிவணி சில்க்ஸ் உதவி மையத்திற்கு வரவேற்கிறோம். நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?'
        : 'Welcome to Shivani Silks Support! How can I assist you today?'
    }
  ]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg: Message = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // Process query match
    const qLower = query.toLowerCase();
    const matched = FAQS.find(faq => faq.keywords.some(k => qLower.includes(k)));

    let botReply = '';
    if (matched) {
      botReply = lang === 'ta' ? matched.replyTa : matched.replyEn;
    } else {
      botReply = lang === 'ta'
        ? 'மன்னிக்கவும், உங்களது கேள்வியை எங்களால் முழுமையாகப் புரிந்துகொள்ள முடியவில்லை. எங்கள் வாட்ஸ்அப் குழுவிடம் பேச கீழே உள்ள WhatsApp பட்டனைக் கிளிக் செய்யவும்.'
        : "I'm sorry, I couldn't quite understand that. Please click the WhatsApp button below to speak directly with our support team.";
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 400);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-rose-900 hover:bg-rose-950 text-amber-200 p-4 rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105"
        aria-label="Open AI Assistant"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white border border-rose-100 rounded-2xl shadow-2xl flex flex-col h-[480px] overflow-hidden">
          {/* Header */}
          <div className="bg-rose-900 text-amber-100 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></span>
              <h3 className="font-semibold text-sm">Shivani Silks AI Assistant</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')}
                className="text-xs bg-rose-800 text-amber-200 px-2 py-1 rounded font-medium"
              >
                {lang === 'ta' ? 'English' : 'தமிழ்'}
              </button>
              <button onClick={() => setIsOpen(false)} className="text-rose-200 hover:text-white text-lg font-bold">
                ✕
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-stone-50 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    m.sender === 'user'
                      ? 'bg-rose-900 text-white rounded-br-none'
                      : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Suggestion Chips */}
          <div className="p-2 bg-stone-100 border-t border-stone-200 flex flex-wrap gap-1 text-xs">
            <button
              onClick={() => handleSend(lang === 'ta' ? 'ஆர்டர் டிராக்கிங்' : 'Track Order')}
              className="bg-white hover:bg-rose-50 text-rose-900 border border-rose-200 px-2 py-1 rounded-full"
            >
              📦 {lang === 'ta' ? 'டிராக்கிங்' : 'Track Order'}
            </button>
            <button
              onClick={() => handleSend(lang === 'ta' ? 'டெலிவரி நாட்கள்' : 'Delivery Time')}
              className="bg-white hover:bg-rose-50 text-rose-900 border border-rose-200 px-2 py-1 rounded-full"
            >
              🚚 {lang === 'ta' ? 'டெலிவரி' : 'Delivery'}
            </button>
            <button
              onClick={() => handleSend(lang === 'ta' ? 'ஆன்லைன் பேமெண்ட்' : 'Online Payment')}
              className="bg-white hover:bg-rose-50 text-rose-900 border border-rose-200 px-2 py-1 rounded-full"
            >
              💳 {lang === 'ta' ? 'ஆன்லைன் பேமெண்ட்' : 'Payment Options'}
            </button>
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-stone-200 flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={lang === 'ta' ? 'உங்கள் கேள்வியை உள்ளிடவும்...' : 'Type your question...'}
              className="flex-1 border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-900"
            />
            <button
              onClick={() => handleSend()}
              className="bg-rose-900 hover:bg-rose-950 text-white px-3 py-2 rounded-lg text-sm font-medium"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
