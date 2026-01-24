// Mobile payment provider icons

export function MPesaIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="12" fill="#00A651"/>
      <path d="M30 40V60M40 35L30 45M40 55L30 65" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M50 35V65M50 35C50 35 55 35 58 38C61 41 65 45 65 50C65 55 61 59 58 62C55 65 50 65 50 65" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <text x="50" y="85" fontSize="14" fill="white" fontWeight="bold" textAnchor="middle">M-PESA</text>
    </svg>
  );
}

export function MixxByYasIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <img 
      src="/mixxbyyas-logo.svg" 
      alt="Mixx by Yas" 
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}

export function AirtelMoneyIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <img 
      src="/airtelmoney-logo.svg" 
      alt="Airtel Money" 
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}

export function HaloPesaIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <img 
      src="/halopesa-logo.svg" 
      alt="HaloPesa" 
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}
