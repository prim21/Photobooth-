import React from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-deep-wine text-champagne font-body selection:bg-burgundy selection:text-white">
      <Navbar />


      {/* Hero Section */}
      <main className="relative grid grid-cols-1 lg:grid-cols-2 min-h-screen">

        {/* Left Column: Text Content */}
        <div className="flex flex-col justify-center pl-12 md:pl-24 lg:pl-48 pr-8 md:pr-12 lg:pr-16 py-20 order-2 lg:order-1 bg-[#2C0407]">

          <h1 className="text-4xl md:text-5xl lg:text-[64px] leading-[1.1] mb-5 max-w-2xl font-heading font-normal">
            Your <span className="italic text-[#E2C792] block md:inline">moment,</span> <br />
            beautifully <br />
            captured.
          </h1>

          <p className="text-[#FDF6E3]/60 text-sm md:text-base leading-relaxed max-w-[400px] mb-8 font-body font-light">
            A digital photobooth experience designed for memories worth keeping. Choose a layout, strike a pose, and download your strip instantly.
          </p>



          <div className="flex flex-wrap items-center gap-8">
            <Link href="/layouts">
              <button className="bg-[#75162D] text-[#C7B7A3] px-8 py-3.5 text-[10px] tracking-[0.25em] uppercase font-body font-bold hover:bg-[#560B18] transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-xl">
                Start Session
              </button>
            </Link>

            <Link href="/layouts" className="group flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase font-body font-bold hover:text-white transition-colors">
              Browse Layouts
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right Column: Visual Element */}
        <div className="relative flex items-center justify-center p-12 lg:p-0 bg-[#40060B] order-1 lg:order-2 overflow-hidden">
          {/* Abstract Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle,_rgba(107,0,34,0.2)_0%,_transparent_60%)] pointer-events-none"></div>

          {/* Photo Strips Container */}
          <div className="relative w-full max-w-sm aspect-[3/4] flex items-center justify-center">

            {/* Back Strip (Secondary) */}
            <div className="absolute transform translate-x-8 -translate-y-4 rotate-[8deg] w-32 md:w-44 aspect-[1/3] bg-[#7D5C53] p-2.5 shadow-2xl opacity-40">
              <div className="flex flex-col gap-2 h-full">
                <div className="bg-[#5C433C] flex-1"></div>
                <div className="bg-[#5C433C] flex-1"></div>
                <div className="bg-[#5C433C] flex-1"></div>
                <div className="bg-[#5C433C] flex-1"></div>
              </div>
            </div>

            {/* Front Strip (Primary) */}
            <div className="relative z-10 transform -rotate-[4deg] w-32 md:w-44 aspect-[1/2.8] bg-[#F2E5C6] p-3 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] transition-all duration-700 hover:rotate-0 hover:scale-105">
              <div className="flex flex-col gap-2.5 h-full">
                {/* Photo slots */}
                <div className="bg-[#C7B7A3] flex-1 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>
                <div className="bg-[#E8D8C4] flex-1 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>
                <div className="bg-[#C7B7A3] flex-1 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                </div>

                {/* Branding footer */}
                <div className="pt-3 pb-1 text-center">
                  <span className="font-heading italic text-[#2C0407] text-[10px] md:text-[12px] opacity-70 tracking-widest">
                    photobooth · 2025
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>



      {/* Decorative side badge */}
      <div className="hidden lg:block fixed bottom-12 right-12 text-[10px] tracking-[0.4em] uppercase [writing-mode:vertical-rl] origin-bottom-right rotate-180 opacity-20 select-none font-body">
        Premium Digital Studio Experience
      </div>
    </div>
  );
}

