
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
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=swap');
          .gullybazaar-font { font-family: 'Poppins', sans-serif; font-weight: 600; }
        `}
      </style>
      <g fill="#d4a117">
        {/* Storefront Icon */}
        <path d="M10,40 L10,80 L110,80 L110,40 Z M10,40 L60,10 L110,40" stroke="#d4a117" strokeWidth="6" strokeLinejoin="round" fill="none" />
        <path d="M20,40 L20,80 M100,40 L100,80" stroke="#d4a117" strokeWidth="6" strokeLinejoin="round" />
        <path d="M10,60 L110,60" stroke="#d4a117" strokeWidth="6" strokeLinejoin="round" />
        {/* Awning */}
        <path d="M10 40 C 22 48, 34 48, 46 40" stroke="#d4a117" strokeWidth="6" fill="none"/>
        <path d="M46 40 C 58 48, 70 48, 82 40" stroke="#d4a117" strokeWidth="6" fill="none"/>
        <path d="M82 40 C 94 48, 106 48, 110 40" stroke="#d4a117" strokeWidth="4" fill="none"/>
        
        {/* Vegetables */}
        <path d="M45,55 C40,50 50,45 55,50 C60,55 50,60 45,55 Z" />
        <path d="M50,48 C52,44 56,44 58,48" stroke="#d4a117" strokeWidth="2.5" fill="none" />
        <path d="M75,55 C70,50 80,45 85,50 C90,55 80,60 75,55 Z" />
        <path d="M80,48 C82,44 86,44 88,48" stroke="#d4a117" strokeWidth="2.5" fill="none" />
      </g>
      {/* Text */}
      <text
        x="60"
        y="105"
        textAnchor="middle"
        className="gullybazaar-font"
        fontSize="18"
        fill="#d4a117"
      >
        GullyBazaar
      </text>
    </svg>
  );
}
