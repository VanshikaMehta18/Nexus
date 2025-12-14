
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LandingPage() {
  const router = useRouter()

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden text-white bg-black/90">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-600/10 blur-[150px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-10 p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="font-bold text-2xl tracking-tighter flex items-center gap-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">DNEA</span>
        </div>
        <div>
          <Link href="/login" className="btn btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold shadow-lg hover:shadow-purple-500/20 transition-all">
            Login / Sign Up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-start relative z-10 px-4 text-center mt-[-80px] pt-40 pb-20">
        <div className="animate-slide-up space-y-8 max-w-4xl">
          <div className="inline-block px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-medium tracking-wide mb-4">
            The Future of Transactions
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-tight">
            Secure <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">High-Value</span><br />
            Escrow with AI
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Describe your deal in plain English. Our AI generates a secure, three-party smart contract dashboard instantly. No code required.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Link href="/login" className="btn btn-primary px-8 py-4 text-lg rounded-xl shadow-xl hover:shadow-purple-500/25 hover:scale-105 transition-all">
              Start Transacting
            </Link>
            <a href="#how-it-works" className="px-8 py-4 text-lg font-medium text-gray-300 hover:text-white transition-colors">
              How it works →
            </a>
          </div>
        </div>

        {/* Floating Stats / Trust Indicators */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 animate-fade-in opacity-80" style={{ animationDelay: '0.3s' }}>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">$50M+</div>
            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Volume Secured</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">0.5s</div>
            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Settlement Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">24/7</div>
            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">AI Agent Support</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">100%</div>
            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Verified</div>
          </div>
        </div>

        {/* How it Works Section */}
        <div id="how-it-works" className="mt-48 max-w-6xl mx-auto w-full px-4 scroll-mt-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Escrow made <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Simple</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Three steps to complete security. No lawyers, no complicated code. Just natural language and peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="glass-card p-8 hover:bg-white/5 transition-all duration-300 hover:scale-[1.02] border-t border-indigo-500/20 group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6 text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-500/20 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">1. Smart Agreement</h3>
              <p className="text-gray-400 leading-relaxed">
                Describe your deal terms in plain English. Our AI instantly translates them into a secure, verifiable smart contract.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-8 hover:bg-white/5 transition-all duration-300 hover:scale-[1.02] border-t border-purple-500/20 group">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 text-purple-400 group-hover:text-purple-300 group-hover:bg-purple-500/20 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">2. Secure Escrow</h3>
              <p className="text-gray-400 leading-relaxed">
                Buyer deposits funds into the secure vault. Money is locked on-chain and can only be moved when conditions are met.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-8 hover:bg-white/5 transition-all duration-300 hover:scale-[1.02] border-t border-pink-500/20 group">
              <div className="w-14 h-14 rounded-2xl bg-pink-500/10 flex items-center justify-center mb-6 text-pink-400 group-hover:text-pink-300 group-hover:bg-pink-500/20 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">3. Instant Release</h3>
              <p className="text-gray-400 leading-relaxed">
                Once the AI Agent or both parties verify delivery, the smart contract automatically releases funds to the seller.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-gray-600 text-sm">
        &copy; {new Date().getFullYear()} DNEA. All rights reserved.
      </footer>
    </div>
  )
}
