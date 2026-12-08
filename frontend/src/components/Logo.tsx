import React from 'react';

export default function Logo({ size = "md", className = "" }: { size?: "sm" | "md" | "lg", className?: string }) {
  const iconSize = size === "sm" ? 36 : size === "lg" ? 64 : 48;
  const textSize = size === "sm" ? "text-xl" : size === "lg" ? "text-4xl" : "text-2xl";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg 
        width={iconSize} 
        height={iconSize} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-xl"
      >
        <defs>
          {/* Deep Blue Gradient for Shield */}
          <linearGradient id="shieldGrad" x1="20" y1="10" x2="80" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E3A8A"/> {/* Blue 900 */}
            <stop offset="1" stopColor="#4338CA"/> {/* Indigo 700 */}
          </linearGradient>
          {/* Cyan to Neon Purple for the AI Eye */}
          <linearGradient id="eyeGrad" x1="30" y1="50" x2="70" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#06B6D4"/> {/* Cyan 500 */}
            <stop offset="1" stopColor="#A855F7"/> {/* Purple 500 */}
          </linearGradient>
        </defs>

        {/* Outer Civic Shield (Hexagon) */}
        <path d="M50 5L88 25V75L50 95L12 75V25L50 5Z" fill="url(#shieldGrad)" />
        
        {/* Inner City Skyline */}
        <path d="M30 65V45H38V65M42 65V35H50V65M54 65V50H62V65" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
        
        {/* Glowing AI Eye / Node */}
        <circle cx="50" cy="50" r="14" fill="white" fillOpacity="0.1" />
        <circle cx="50" cy="50" r="8" fill="url(#eyeGrad)" />
        <circle cx="50" cy="50" r="4" fill="white" />
        
        {/* AI Sparkle */}
        <path d="M75 25L78 32L85 35L78 38L75 45L72 38L65 35L72 32L75 25Z" fill="#06B6D4" />
      </svg>
      
      <div className={`font-black tracking-tighter ${textSize} flex flex-col leading-none`}>
        <div>
          <span className="text-slate-900">Civic</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600">Eye</span>
        </div>
        <span className="text-[10px] font-bold tracking-widest text-slate-400 mt-1 uppercase">AI Platform</span>
      </div>
    </div>
  );
}