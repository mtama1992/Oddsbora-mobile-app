import { useState, useEffect } from 'react';
import { Newspaper, X, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';

interface NewsItem {
  id: number;
  headline: string;
  summary: string;
  content: string;
  source: string;
  time: string;
  category: string;
  imageUrl: string;
}

export function StatsBar() {
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const newsItems: NewsItem[] = [
    {
      id: 1,
      headline: "Manchester United seals dramatic last-minute victory against Liverpool",
      summary: "Red Devils score in stoppage time to secure crucial three points",
      content: "In a thrilling encounter at Old Trafford, Manchester United came from behind to defeat Liverpool 3-2 in stoppage time. The match saw end-to-end action with both teams creating numerous chances. Marcus Rashford's late goal sent the home fans into delirium and keeps United's title hopes alive.",
      source: "Premier League News",
      time: "2 hours ago",
      category: "Football",
      imageUrl: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80"
    },
    {
      id: 2,
      headline: "Simba SC dominates East African derby with 4-0 win over Yanga",
      summary: "Msimbazi reds show superiority in Dar es Salaam showdown",
      content: "Simba SC delivered a masterclass performance at Benjamin Mkapa Stadium, defeating rivals Yanga SC 4-0 in the highly anticipated Dar es Salaam derby. The home side controlled the match from start to finish, with goals from their star attackers demonstrating their championship credentials.",
      source: "NBC Premier League",
      time: "4 hours ago",
      category: "Football",
      imageUrl: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80"
    },
    {
      id: 3,
      headline: "Barcelona announces major signing ahead of transfer deadline",
      summary: "Catalan giants complete €80M deal for Brazilian wonderkid",
      content: "FC Barcelona has confirmed the signing of 21-year-old Brazilian midfielder in a deal worth €80 million. The young star arrives from South American football with high expectations and is set to add creativity to Barcelona's midfield. The club believes this signing will strengthen their squad for both domestic and European competitions.",
      source: "La Liga Updates",
      time: "6 hours ago",
      category: "Transfers",
      imageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80"
    },
    {
      id: 4,
      headline: "Champions League quarter-finals draw produces blockbuster matchups",
      summary: "European giants set for mouth-watering clashes",
      content: "The UEFA Champions League quarter-final draw has delivered several exciting matchups including Bayern Munich vs Real Madrid and Manchester City vs PSG. Football fans worldwide are eagerly anticipating these high-stakes encounters that promise to showcase the best talent European football has to offer.",
      source: "UEFA News",
      time: "8 hours ago",
      category: "Champions League",
      imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80"
    },
    {
      id: 5,
      headline: "Azam FC secures top-four finish with convincing win",
      summary: "Ice Cream Makers beat Coastal Union 3-1 to seal playoff spot",
      content: "Azam FC guaranteed their place in next season's continental competition with a commanding 3-1 victory over Coastal Union. The win confirms their top-four finish in the NBC Premier League with two matches still remaining. Coach celebrated the achievement as a reward for the team's consistent performances throughout the season.",
      source: "Tanzania Football",
      time: "10 hours ago",
      category: "Football",
      imageUrl: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800&q=80"
    },
    {
      id: 6,
      headline: "Premier League top scorer race heats up with three games remaining",
      summary: "Haaland, Kane, and Salah battle for Golden Boot",
      content: "The race for the Premier League Golden Boot is reaching its climax with just three matches left. Erling Haaland leads with 28 goals, closely followed by Harry Kane on 26 and Mohamed Salah on 25. All three strikers are in red-hot form, setting up a thrilling finale to the season.",
      source: "EPL Statistics",
      time: "12 hours ago",
      category: "Football",
      imageUrl: "https://images.unsplash.com/photo-1606925797300-0b35e9d1794e?w=800&q=80"
    }
  ];

  // Auto-rotate news every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentNewsIndex((prev) => (prev + 1) % newsItems.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [newsItems.length]);

  const handlePrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentNewsIndex((prev) => (prev - 1 + newsItems.length) % newsItems.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentNewsIndex((prev) => (prev + 1) % newsItems.length);
  };

  const currentNews = newsItems[currentNewsIndex];

  return (
    <>
      {/* News Banner with Image */}
      <div 
        onClick={() => setSelectedNews(currentNews)}
        className="relative rounded-lg overflow-hidden cursor-pointer group h-40 sm:h-48"
      >
        {/* Navigation Buttons */}
        <button
          onClick={handlePrevious}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all duration-200 hover:scale-110"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all duration-200 hover:scale-110"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
          style={{ 
            backgroundImage: `url(${currentNews.imageUrl})`,
            filter: 'brightness(0.4)'
          }}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

        {/* Content Overlay - Visible on hover */}
        <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Live</span>
            <span className="text-green-400 text-xs font-semibold">{currentNews.category}</span>
          </div>
          <h3 className="text-white font-bold text-sm sm:text-base leading-tight mb-2">
            {currentNews.headline}
          </h3>
          <p className="text-gray-300 text-xs sm:text-sm line-clamp-2 mb-2">
            {currentNews.summary}
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{currentNews.source}</span>
            <span>•</span>
            <span>{currentNews.time}</span>
          </div>
        </div>

        {/* Bottom Bar - Always visible */}
        <div className="absolute bottom-0 left-0 right-0 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="bg-green-600 rounded-full p-1.5">
                <Newspaper className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Live</span>
              <span className="text-white text-xs font-semibold">{currentNews.category}</span>
            </div>
            <ExternalLink className="w-4 h-4 text-white opacity-70" />
          </div>
          <h3 className="text-white font-bold text-xs sm:text-sm leading-tight line-clamp-2 group-hover:opacity-0 transition-opacity duration-300">
            {currentNews.headline}
          </h3>
        </div>

        {/* Progress indicator */}
        <div className="absolute top-0 left-0 right-0 flex gap-1 p-2">
          {newsItems.map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                index === currentNewsIndex ? 'bg-green-500' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* News Modal */}
      {selectedNews && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700 shadow-2xl">
            {/* Header with Image */}
            <div className="relative h-48 sm:h-64">
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ 
                  backgroundImage: `url(${selectedNews.imageUrl})`,
                  filter: 'brightness(0.5)'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent" />
              
              <button
                onClick={() => setSelectedNews(null)}
                className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors bg-black/50 rounded-full p-2"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase">
                    Live News
                  </span>
                  <span className="text-green-400 text-xs font-semibold">{selectedNews.category}</span>
                </div>
                <h2 className="text-white font-bold text-lg sm:text-xl leading-tight">
                  {selectedNews.headline}
                </h2>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6">
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-800">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Newspaper className="w-4 h-4 text-green-500" />
                  <span className="font-semibold text-white">{selectedNews.source}</span>
                </div>
                <span className="text-gray-500 text-xs">•</span>
                <span className="text-gray-400 text-xs">{selectedNews.time}</span>
              </div>

              <p className="text-green-400 font-semibold text-base mb-4">
                {selectedNews.summary}
              </p>

              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                  {selectedNews.content}
                </p>
              </div>

              {/* Additional Actions */}
              <div className="mt-6 pt-4 border-t border-gray-800">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
