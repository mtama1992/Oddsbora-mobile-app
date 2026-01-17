import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Banner {
  id: number;
  image: string;
  link: string;
  title: string;
}

const mockBanners: Banner[] = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=400&fit=crop',
    link: '#',
    title: 'Welcome Bonus - Get 100% on First Deposit',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800&h=400&fit=crop',
    link: '#',
    title: 'Premium Tips - 90% Win Rate',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&h=400&fit=crop',
    link: '#',
    title: 'Join Our VIP Telegram Channel',
  },
];

const STORAGE_KEY = 'ads';

export function AdvertisementBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [banners, setBanners] = useState<Banner[]>(mockBanners);

  useEffect(() => {
    const load = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const mapped: Banner[] = (raw as any[])
          .filter((a: any) => a?.active)
          .map((a: any, idx: number) => ({
            id: idx + 1,
            image: String(a?.image || ''),
            link: String(a?.link || '#'),
            title: String(a?.title || ''),
          }));
        setBanners(mapped.length > 0 ? mapped : mockBanners);
      } catch {
        setBanners(mockBanners);
      }
    };
    load();
    const handler = () => load();
    window.addEventListener('adminAdsUpdated', handler as EventListener);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('adminAdsUpdated', handler as EventListener);
      window.removeEventListener('storage', handler);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [banners.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-lg">
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner) => (
          <div key={banner.id} className="min-w-full">
            <a href={banner.link} target="_blank" rel="noopener noreferrer" className="block">
              <div className="relative h-48 overflow-hidden rounded-lg">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-white font-semibold text-sm line-clamp-2">{banner.title}</p>
                    <span className="text-[11px] text-emerald-200 underline">Open</span>
                  </div>
                  <p className="text-[11px] text-gray-300 truncate mt-1">{banner.link}</p>
                </div>
              </div>
            </a>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={goToPrevious}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
        aria-label="Previous banner"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
        aria-label="Next banner"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex ? 'bg-white w-6' : 'bg-white/50'
            }`}
            aria-label={`Go to banner ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}