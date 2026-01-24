import { useEffect, useState } from 'react';

interface BettingSite {
  id: number;
  name: string;
  logo: string;
  affiliateLink: string;
  bannerImage?: string;
  appLink?: string;
}

const mockBettingSites: BettingSite[] = [
  {
    id: 1,
    name: 'BetPawa',
    logo: '/betpawa-logo.svg',
    affiliateLink: 'https://www.betpawa.co.tz',
  },
  {
    id: 2,
    name: 'Betalion',
    logo: '/betalion-logo.svg',
    affiliateLink: 'https://www.betalion.co.tz',
  },
  {
    id: 3,
    name: 'Betway',
    logo: '/betway-logo.svg',
    affiliateLink: 'https://www.betway.co.tz',
  },
  {
    id: 4,
    name: '888bet',
    logo: '/888bet-logo.svg',
    affiliateLink: 'https://www.888bet.co.tz',
  },
  {
    id: 5,
    name: 'SportyBet',
    logo: '/sportybet-logo.svg',
    affiliateLink: 'https://www.sportybet.co.tz',
  },
  {
    id: 6,
    name: 'SportPesa',
    logo: '/sportpesa-logo.svg',
    affiliateLink: 'https://www.sportpesa.co.tz',
  },
];

const STORAGE_KEY = 'bettingPartners';

export function AffiliateBettingSites() {
  const [sites, setSites] = useState<BettingSite[]>(mockBettingSites);

  useEffect(() => {
    const load = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (Array.isArray(raw) && raw.length > 0) {
          const mapped: BettingSite[] = raw.map((p: any, idx: number) => ({
            id: idx + 1,
            name: String(p?.name || ''),
              logo: String(p?.logo || '/logo.svg'),
              bannerImage: p?.bannerImage ? String(p.bannerImage) : undefined,
              appLink: p?.appLink ? String(p.appLink) : undefined,
              affiliateLink: String(p?.url || '#'),
          }));
          setSites(mapped);
        } else {
          setSites(mockBettingSites);
        }
      } catch {
        setSites(mockBettingSites);
      }
    };
    load();
    const handler = () => load();
    window.addEventListener('adminPartnersUpdated', handler as EventListener);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('adminPartnersUpdated', handler as EventListener);
      window.removeEventListener('storage', handler);
    };
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Betting Partners</h2>
      <div className="grid grid-cols-4 gap-2">
        {sites.map((site) => (
          <a
            key={site.id}
                href={site.appLink || site.affiliateLink}
            className="bg-white rounded-lg p-2 flex flex-col items-center justify-center hover:shadow-lg transition-all hover:scale-105"
            target="_blank"
            rel="noopener noreferrer"
          >
                <div className="w-12 h-12 mb-1 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img
                    src={site.bannerImage || site.logo}
                    alt={site.name}
                    className="w-full h-full object-contain p-1"
                  />
                </div>
            <span className="text-xs text-center font-semibold text-gray-800 line-clamp-2">
              {site.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}