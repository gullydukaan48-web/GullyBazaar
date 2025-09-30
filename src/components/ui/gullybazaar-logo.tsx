
import { cn } from "@/lib/utils";

export function GullyBazaarLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      className={cn("w-auto h-16", className)}
      aria-labelledby="gullybazaar-logo-title"
    >
      <title id="gullybazaar-logo-title">GullyBazaar Logo</title>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500&display=swap');
          .gullybazaar-font { font-family: 'Poppins', sans-serif; font-weight: 500; }
        `}
      </style>
      <g fill="#c5a557">
        {/* Shopping Bag Icon */}
        <path d="M25,30 L95,30 L105,80 L15,80 Z" />
        <path d="M45,30 C45,10 75,10 75,30" stroke="#c5a557" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="48" cy="40" r="3" fill="#2c2c2c" />
        <circle cx="72" cy="40" r="3" fill="#2c2c2c" />
        
        {/* Text */}
        <text
          x="60"
          y="105"
          textAnchor="middle"
          className="gullybazaar-font"
          fontSize="22"
          fill="#c5a557"
        >
          GullyBazaar
        </text>
      </g>
    </svg>
  );
}
