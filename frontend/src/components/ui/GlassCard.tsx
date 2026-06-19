'use client';
import React, { useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';

interface GlassCardProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onButtonClick?: () => void;
  className?: string;
}

export default function GlassCard({
  title = "Design Smarter, Not Harder",
  description = "Unlock powerful tools to create pixel-perfect designs in record time.",
  buttonText = "Get Started",
  onButtonClick,
  className = "",
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Motion values for tracking mouse position (-0.5 to 0.5 relative to card center)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for rotation
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), { damping: 20, stiffness: 160 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), { damping: 20, stiffness: 160 });

  // Translation (depth effect) for elements inside the card
  const graphicTranslateX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-15, 15]), { damping: 20, stiffness: 160 });
  const graphicTranslateY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-15, 15]), { damping: 20, stiffness: 160 });
  
  const textTranslateX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), { damping: 25, stiffness: 180 });
  const textTranslateY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-6, 6]), { damping: 25, stiffness: 180 });

  // Dynamic radial gradient background that follows the mouse (Shine effect)
  const shineBackground = useTransform([mouseX, mouseY], ([xVal, yVal]) => {
    const pctX = (Number(xVal) + 0.5) * 100;
    const pctY = (Number(yVal) + 0.5) * 100;
    return `radial-gradient(circle at ${pctX}% ${pctY}%, rgba(255, 178, 97, 0.12) 0%, rgba(255, 255, 255, 0) 60%)`;
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const x = (event.clientX - rect.left) / width - 0.5;
    const y = (event.clientY - rect.top) / height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className={`glass-wobble-container relative w-full flex items-center justify-center py-20 overflow-hidden min-h-[600px] ${className}`}>
      {/* Background Accent Wobble Cards & Lights */}
      <div className="glass-accents">
        <div className="acc-card"></div>
        <div className="acc-card"></div>
        <div className="acc-card"></div>
        <div className="light"></div>
        <div className="light sm"></div>
        <div className="top-light"></div>
      </div>

      {/* Main Glassmorphic Card with 3D Tilt */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileTap={{ scale: 0.98 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="design-smarter-card cursor-pointer group"
      >
        {/* Shine Overlay Layer */}
        <motion.div 
          style={{ 
            background: shineBackground,
            transform: "translateZ(1px)"
          }}
          className="absolute inset-0 pointer-events-none rounded-2xl z-20"
        />

        {/* Custom Premium SVG Graphic: Holographic Logistics Globe */}
        <motion.div
          style={{
            x: graphicTranslateX,
            y: graphicTranslateY,
            transformStyle: "preserve-3d",
            transform: "translateZ(40px)"
          }}
          className="absolute top-8 left-0 right-0 w-[85%] h-[200px] mx-auto flex items-center justify-center z-10 select-none pointer-events-none"
        >
          <svg
            className="w-full h-full filter drop-shadow-[0_0_25px_rgba(227,27,35,0.4)]"
            viewBox="0 0 240 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer Orbit Ring with Dash Animation */}
            <circle cx="120" cy="100" r="75" stroke="url(#accentGrad)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.3">
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 120 100"
                to="360 120 100"
                dur="40s"
                repeatCount="indefinite"
              />
            </circle>

            {/* Glowing Radar Sweep Ring */}
            <circle cx="120" cy="100" r="90" stroke="url(#radarGrad)" strokeWidth="1" strokeDasharray="180 180" opacity="0.4">
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 120 100"
                to="360 120 100"
                dur="12s"
                repeatCount="indefinite"
              />
            </circle>

            {/* Globe Sphere Rings */}
            <ellipse cx="120" cy="100" rx="60" ry="25" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <ellipse cx="120" cy="100" rx="25" ry="60" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            
            {/* Horizontal Grid Line */}
            <line x1="50" y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <line x1="120" y1="30" x2="120" y2="170" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

            {/* Core Holographic Globe Sphere */}
            <circle cx="120" cy="100" r="60" stroke="url(#globeGrad)" strokeWidth="2" opacity="0.8" />

            {/* Floating Tech Grid/Nodes */}
            <g opacity="0.8">
              {/* Node 1 */}
              <circle cx="95" cy="70" r="3.5" fill="#ff9e3d">
                <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
              </circle>
              {/* Path 1 -> 2 */}
              <path d="M95 70 Q110 60 135 65" stroke="#ff9e3d" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />

              {/* Node 2 */}
              <circle cx="135" cy="65" r="4.5" fill="#e31b23">
                <animate attributeName="r" values="3.5;5.5;3.5" dur="1.5s" repeatCount="indefinite" />
              </circle>
              
              {/* Node 3 */}
              <circle cx="85" cy="115" r="4" fill="#ffffff">
                <animate attributeName="opacity" values="1;0.2;1" dur="2.5s" repeatCount="indefinite" />
              </circle>
              {/* Path 3 -> 4 */}
              <path d="M85 115 T155 125" stroke="#fff" strokeWidth="0.8" opacity="0.4" />

              {/* Node 4 */}
              <circle cx="155" cy="125" r="3" fill="#ffc78e" />

              {/* Flight route */}
              <path d="M70 100 Q120 40 170 100" stroke="url(#routeGrad)" strokeWidth="2" strokeLinecap="round">
                <animate
                  attributeName="stroke-dasharray"
                  values="0, 200; 200, 200; 200, 200"
                  keyTimes="0; 0.5; 1"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </path>
            </g>

            {/* Glowing Holographic Core (Center) */}
            <circle cx="120" cy="100" r="8" fill="url(#coreGlow)" opacity="0.6" />
            <circle cx="120" cy="100" r="3" fill="#fff" />

            {/* SVG Definitions for gradients */}
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="60%" stopColor="#e31b23" />
                <stop offset="100%" stopColor="#e31b23" stopOpacity="0" />
              </radialGradient>
              
              <linearGradient id="globeGrad" x1="60" y1="40" x2="180" y2="160" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffc78e" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#ff9429" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#e31b23" stopOpacity="0.1" />
              </linearGradient>

              <linearGradient id="accentGrad" x1="45" y1="25" x2="195" y2="175" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffc78e" />
                <stop offset="100%" stopColor="#e31b23" />
              </linearGradient>

              <linearGradient id="routeGrad" x1="70" y1="70" x2="170" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ff9e3d" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#e31b23" />
              </linearGradient>

              <radialGradient id="radarGrad" cx="50%" cy="50%" r="50%">
                <stop offset="90%" stopColor="#ff9e3d" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#e31b23" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Content Section with depth translation */}
        <motion.div
          style={{
            x: textTranslateX,
            y: textTranslateY,
            transformStyle: "preserve-3d",
            transform: "translateZ(30px)"
          }}
          className="relative z-10 w-full"
        >
          <h2 className="group-hover:text-[#ffc78e] transition-colors duration-300">{title}</h2>
          <p className="group-hover:text-white/80 transition-colors duration-300">{description}</p>
          <div className="btn-get-started select-none" onClick={onButtonClick}>
            {buttonText}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
