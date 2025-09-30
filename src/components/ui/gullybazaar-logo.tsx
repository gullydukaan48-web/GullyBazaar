
import { cn } from "@/lib/utils";

export function GullyBazaarLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn("w-auto h-16", className)}
      aria-labelledby="gullybazaar-logo-title"
    >
      <title id="gullybazaar-logo-title">GullyBazaar Logo</title>
      <defs>
        <style>
          {`
            @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=swap');
            .gullybazaar-font { font-family: 'Poppins', sans-serif; font-weight: 600; }
          `}
        </style>
      </defs>
      <g className="text-primary" fill="currentColor">
        {/* Shopping Bag Icon */}
        <path d="M20,30 L80,30 L85,75 L15,75 Z" />
        <path d="M35,28 C35,15 65,15 65,28" stroke="currentColor" strokeWidth="6" fill="none" />
      </g>
      {/* Text */}
      <text
        x="50"
        y="92"
        textAnchor="middle"
        className="gullybazaar-font"
        fontSize="16"
        fill="#333333"
      >
        GullyBazaar
      </text>
    </svg>
  );
}
