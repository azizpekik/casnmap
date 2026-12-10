import React from "react";
import { cn } from "@/lib/format";

interface CasnMapLogoProps {
  className?: string;
}

/**
 * Minimalist geometric CASNMap mark (flat civic design, zero flashy gradients):
 * - Crisp Map Pin outer form (location / navigation)
 * - Clean negative-space Civic Arch / "A" Chevron pointing North (ASN + compass direction)
 * - Single warm gold accent diamond at apex (state emblem cue)
 */
export function CasnMapLogo({ className }: CasnMapLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      {/* Flat deep Indonesian civic navy squircle */}
      <rect width="36" height="36" rx="9" fill="#1E3A8A" />

      {/* Clean solid white Map Pin silhouette */}
      <path
        d="M18 6C12.753 6 8.5 10.253 8.5 15.5C8.5 21.75 16.05 28.55 17.42 29.74C17.75 30.03 18.25 30.03 18.58 29.74C19.95 28.55 27.5 21.75 27.5 15.5C27.5 10.253 23.247 6 18 6Z"
        fill="#FFFFFF"
      />

      {/* Minimalist North-Arrow / "A" (ASN + Navigation) cut cleanly inside the pin */}
      <path
        d="M18 10.4L12.9 20.6H15.65L18 15.65L20.35 20.6H23.1L18 10.4Z"
        fill="#1E3A8A"
      />

      {/* Single subtle gold accent bar/diamond uniting the "A" (civic badge cue) */}
      <rect x="16.45" y="18.3" width="3.1" height="2.3" rx="0.6" fill="#F59E0B" />
    </svg>
  );
}
