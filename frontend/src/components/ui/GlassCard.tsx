'use client';
import React from 'react';
import Image from 'next/image';

interface GlassCardProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onButtonClick?: () => void;
  graphicUrl?: string;
  className?: string;
}

export default function GlassCard({
  title = "Design Smarter, Not Harder",
  description = "Unlock powerful tools to create pixel-perfect designs in record time.",
  buttonText = "Get Started",
  onButtonClick,
  graphicUrl = "https://assets.codepen.io/3421562/figma_graphic.png",
  className = "",
}: GlassCardProps) {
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

      {/* Main Glassmorphic Card */}
      <div className="design-smarter-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={graphicUrl}
          alt="Card Graphic"
          className="figma-graphic"
        />
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="btn-get-started" onClick={onButtonClick}>
          {buttonText}
        </div>
      </div>
    </div>
  );
}
