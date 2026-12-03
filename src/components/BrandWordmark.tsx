import React from "react";

interface BrandWordmarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  light?: boolean;
}

/**
 * ZAR خ AA wordmark with brushed gold (#C5A059) exclusively on the Pashto/Urdu "خ".
 */
export function BrandWordmark({
  className = "",
  size = "md",
  light = false,
}: BrandWordmarkProps) {
  const sizeClasses = {
    sm: "text-base tracking-[0.2em]",
    md: "text-xl sm:text-2xl tracking-[0.22em]",
    lg: "text-3xl sm:text-4xl tracking-[0.22em]",
  }[size];

  const inkColor = light ? "text-white" : "text-[#111111]";

  return (
    <span
      dir="ltr"
      aria-label="ZAR خ AA"
      className={`inline-flex items-baseline font-serif font-medium select-none uppercase ${sizeClasses} ${inkColor} ${className}`}
    >
      <span>ZAR</span>
      <span
        dir="rtl"
        lang="ps"
        className="mx-[0.14em] inline-block text-[#C5A059] font-normal leading-none"
        style={{ letterSpacing: 0 }}
      >
        خ
      </span>
      <span>AA</span>
    </span>
  );
}
