'use client';

export default function WhatsAppButton({ phone = '919876543210', text = 'Hello Shivani Silks! I have a question about your sarees.' }: { phone?: string; text?: string }) {
  const url = `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-50 flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
      aria-label="Chat on WhatsApp"
    >
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path d="M12.031 0C5.385 0 0 5.385 0 12.031c0 2.124.553 4.197 1.603 6.014L.065 23.935l6.082-1.594c1.751.954 3.738 1.456 5.884 1.456 6.646 0 12.031-5.385 12.031-12.031C24.062 5.385 18.677 0 12.031 0zm.016 22.041c-1.854 0-3.664-.492-5.241-1.423l-.376-.222-3.606.944.961-3.515-.246-.391C2.502 15.82 1.95 13.978 1.95 12.031c0-5.558 4.523-10.081 10.081-10.081 5.558 0 10.081 4.523 10.081 10.081 0 5.558-4.523 10.081-10.065 10.081zm5.524-7.532c-.303-.152-1.792-.885-2.07-.986-.278-.101-.481-.152-.684.152-.202.303-.784.986-.961 1.189-.177.202-.354.227-.657.076-1.758-.881-2.92-1.572-4.088-3.585-.31-.535.31-.497.885-1.649.076-.152.038-.278-.013-.379-.051-.101-.481-1.162-.659-1.591-.173-.418-.349-.361-.481-.368h-.405c-.139 0-.365.052-.556.261-.19.209-.733.716-.733 1.746 0 1.03.749 2.025.853 2.165.104.14 1.474 2.25 3.57 3.155 1.543.666 2.148.729 2.921.614.47-.07 1.792-.733 2.045-1.441.253-.708.253-1.314.177-1.441-.076-.126-.278-.202-.581-.354z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp Chat</span>
    </a>
  );
}
