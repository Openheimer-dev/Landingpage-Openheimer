import React from "react";

interface LogoIconProps {
  className?: string;
  size?: number;
}

export function LogoIcon({ className = "w-9 h-9", size }: LogoIconProps) {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id="logic-nodes-grad-comp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      {/* Losango / Nó de fluxo de lógica & arquitetura com curvas de vértice suaves */}
      <path
        d="M 50 18
           L 82 50
           L 50 82
           L 18 50
           Z"
        stroke="url(#logic-nodes-grad-comp)"
        strokeWidth="7"
        strokeLinejoin="round"
      />

      {/* Núcleo central iluminado em branco puro */}
      <circle cx="50" cy="50" r="10" fill="#FFFFFF" />
    </svg>
  );
}
