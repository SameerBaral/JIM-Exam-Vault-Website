import React from 'react';

const Logo = ({ className = "w-5 h-5 sm:w-6 sm:h-6", containerClassName = "p-2 sm:p-2.5" }) => {
  return (
    <div className={`${containerClassName} bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center`}>
      <svg className={`${className} text-white`} viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Shield outline */}
        <path d="M256 64 C340 64 416 96 416 192 C416 320 288 416 256 448 C224 416 96 320 96 192 C96 96 172 64 256 64 Z" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="18" strokeLinejoin="round"/>
        {/* Book Left Page */}
        <path d="M244 192 C196 176 144 184 144 184 V328 C144 328 196 320 244 336 V192 Z" fill="white"/>
        {/* Book Right Page */}
        <path d="M268 192 C316 176 368 184 368 184 V328 C368 328 316 320 268 336 V192 Z" fill="white"/>
        {/* Center Spine */}
        <path d="M256 180 V344" stroke="white" strokeWidth="10" strokeLinecap="round"/>
        {/* Keyhole Emblem Circle */}
        <circle cx="256" cy="244" r="30" fill="#090d16" stroke="white" strokeWidth="6" />
        {/* Keyhole Shape */}
        <path d="M256 228 C262 228 266.5 232.5 266.5 238 C266.5 242 264.2 245.5 261 247.3 L264.5 266 H247.5 L251 247.3 C247.8 245.5 245.5 242 245.5 238 C245.5 232.5 250 228 256 228 Z" fill="white" />
        {/* Graduation Cap Top */}
        <path d="M256 124 L308 148 L256 172 L204 148 Z" fill="white" />
      </svg>
    </div>
  );
};

export default Logo;
