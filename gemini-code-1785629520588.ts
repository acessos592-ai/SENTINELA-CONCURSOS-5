export function SentinelaLogo({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 100 118" className={className}>
      <defs>
        <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8a6c2f" />
          <stop offset="35%" stopColor="#e3c878" />
          <stop offset="55%" stopColor="#fff4d6" />
          <stop offset="75%" stopColor="#c9a24b" />
          <stop offset="100%" stopColor="#8a6c2f" />
        </linearGradient>
      </defs>
      <path
        d="M50 4 L88 18 V52 C88 82 70 100 50 114 C30 100 12 82 12 52 V18 Z"
        fill="none"
        stroke="url(#brassGrad)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M50 15 L78 26 V52 C78 74 65 89 50 100 C35 89 22 74 22 52 V26 Z"
        fill="none"
        stroke="url(#brassGrad)"
        strokeWidth="2"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path
        d="M30 46 C38 32 62 32 70 46 C62 56 38 56 30 46 Z"
        fill="none"
        stroke="url(#brassGrad)"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="50" cy="46" r="10" fill="none" stroke="url(#brassGrad)" strokeWidth="4.5" />
      <circle cx="50" cy="46" r="3.4" fill="url(#brassGrad)" />
      <path
        d="M33 60 L50 68 L67 60"
        fill="none"
        stroke="url(#brassGrad)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}