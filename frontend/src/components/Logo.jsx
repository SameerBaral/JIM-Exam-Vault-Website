import React from 'react';

const Logo = ({ className = "w-5 h-5 sm:w-6 sm:h-6", containerClassName = "p-2 sm:p-2.5" }) => {
  return (
    <div className={`${containerClassName} bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center`}>
      <svg className={`${className} text-white`} viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Academic Crest Outer Shield Boundary */}
        <path d="M128 112 H384 V360 C384 416 256 456 256 456 C256 456 128 416 128 360 V112 Z" 
              fill="white" fillOpacity="0.15" stroke="white" strokeWidth="16" strokeLinejoin="round"/>

        {/* Graduation Mortarboard Cap (Top) */}
        <path d="M256 128 L352 176 L256 224 L160 176 Z" fill="white" />
        <path d="M192 196 V236 C192 256 220 268 256 268 C292 268 320 256 320 236 V196" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
        <path d="M336 186 V246 C336 252 332 256 328 256" stroke="white" strokeWidth="8" strokeLinecap="round"/>

        {/* Open Book Emblem (Middle) */}
        {/* Left Page */}
        <path d="M244 280 C192 264 148 272 148 272 V376 C148 376 192 368 244 384 V280 Z" 
              fill="none" stroke="white" strokeWidth="12" strokeLinejoin="round" />
        {/* Right Page */}
        <path d="M268 280 C320 264 364 272 364 272 V376 C364 376 320 368 268 384 V280 Z" 
              fill="none" stroke="white" strokeWidth="12" strokeLinejoin="round" />

        {/* Center Book Spine Line */}
        <path d="M256 272 V388" stroke="white" strokeWidth="10" strokeLinecap="round"/>

        {/* Academic Excellence Star (Bottom Center) */}
        <polygon points="256,368 264,388 286,388 268,400 274,420 256,408 238,420 244,400 226,388 248,388" 
                 fill="white" />
      </svg>
    </div>
  );
};

export default Logo;
