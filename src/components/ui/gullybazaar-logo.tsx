
import { cn } from "@/lib/utils";

export function GullyBazaarLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 140 120"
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
        <path d="M35,30 L105,30 L115,80 L25,80 Z" />
        <path d="M55,30 C55,10 85,10 85,30" stroke="#c5a557" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="58" cy="40" r="3" fill="#2c2c2c" />
        <circle cx="82" cy="40" r="3" fill="#2c2c2c" />
        
        {/* Text */}
        <text
          x="70"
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
