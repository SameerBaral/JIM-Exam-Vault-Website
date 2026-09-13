import React from 'react';

const Logo = ({ className = "w-6 h-6 sm:w-7 sm:h-7", containerClassName = "p-2 sm:p-2.5" }) => {
  return (
    <div className={`${containerClassName} bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center`}>
      <svg className={`${className} text-white`} viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Outer Shield Frame - Rescaled to fill canvas */}
        <path 
          d="M64 48 H448 V368 C448 440 256 488 256 488 C256 488 64 440 64 368 V48 Z" 
          fill="white" 
          fillOpacity="0.18" 
          stroke="white" 
          strokeWidth="24" 
          strokeLinejoin="round"
        />

        {/* Graduation Mortarboard Cap (Top) */}
        <path d="M256 72 L424 144 L256 216 L88 144 Z" fill="white" />
        <path 
          d="M144 176 V228 C144 256 192 276 256 276 C320 276 368 256 368 228 V176" 
          fill="none" 
          stroke="white" 
          strokeWidth="18" 
          strokeLinecap="round" 
        />
        <path d="M396 162 V242 C396 250 390 256 382 256" stroke="white" strokeWidth="12" strokeLinecap="round"/>

        {/* Open Book Emblem (Middle) */}
        {/* Left Page */}
        <path 
          d="M236 292 C152 272 84 282 84 282 V416 C84 416 152 406 236 426 V292 Z" 
          fill="none" 
          stroke="white" 
          strokeWidth="18" 
          strokeLinejoin="round" 
        />
        {/* Right Page */}
        <path 
          d="M276 292 C360 272 428 282 428 282 V416 C428 416 360 406 276 426 V292 Z" 
          fill="none" 
          stroke="white" 
          strokeWidth="18" 
          strokeLinejoin="round" 
        />

        {/* Center Book Spine Line */}
        <path d="M256 284 V436" stroke="white" strokeWidth="16" strokeLinecap="round"/>

        {/* Academic Excellence Star (Bottom Center) */}
        <polygon 
          points="256,412 266,434 290,434 270,448 277,470 256,456 235,470 242,448 222,434 246,434" 
          fill="white" 
        />
      </svg>
    </div>
  );
};

export default Logo;
