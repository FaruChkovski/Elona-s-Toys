'use client'


export function FloatingWhatsApp() {
  const number = '96178702712'

  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-[30px] right-[24px] z-[70] flex items-center justify-center w-14 h-14 bg-[#F1C40F] rounded-full shadow-lg shadow-black/20 transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#F1C40F]/40"
      aria-label="Chat on WhatsApp"
    >
      <span className="text-2xl">💬</span>
    </a>
  )
}
