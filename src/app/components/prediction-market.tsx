import { useEffect, useMemo, useState } from 'react';
import { Lock, TrendingUp, Target, Gift, ChevronDown } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';

interface Prediction {
  id: number;
  teams: string;
  odds: string;
  predictionType: string;
  matchTime: string;
  confidence: 'High' | 'Medium' | 'Low';
  category: string;
  isFree: boolean;
  isPaid: boolean;
}

const mockPredictions: Prediction[] = [
  {
    id: 1,
    teams: 'Simba SC vs Young Africans',
    odds: '2.50',
    predictionType: 'Over 2.5 Goals',
    matchTime: '18:00',
    confidence: 'High',
    category: 'Over 2.5',
    isFree: false,
    isPaid: true,
  },
  {
    id: 2,
    teams: 'Azam FC vs Yanga SC',
    odds: '1.85',
    predictionType: 'Home Win',
    matchTime: '16:30',
    confidence: 'High',
    category: 'Sure Odd',
    isFree: false,
    isPaid: true,
  },
  {
    id: 3,
    teams: 'Coastal Union vs Namungo',
    odds: '1.65',
    predictionType: 'Over 1.5 Goals',
    matchTime: '19:00',
    confidence: 'Medium',
    category: 'Over 1.5',
    isFree: false,
    isPaid: true,
  },
  {
    id: 4,
    teams: 'Geita Gold vs Tanzania Prisons',
    odds: '2.10',
    predictionType: 'Both Teams to Score',
    matchTime: '15:00',
    confidence: 'Medium',
    category: 'Free Predictions',
    isFree: true,
    isPaid: false,
  },
  {
    id: 5,
    teams: 'Manchester United vs Liverpool',
    odds: '3.20',
    predictionType: 'Over 2.5 Goals',
    matchTime: '22:00',
    confidence: 'High',
    category: 'Premium',
    isFree: false,
    isPaid: true,
  },
  {
    id: 6,
    teams: 'Barcelona vs Real Madrid',
    odds: '2.80',
    predictionType: 'BTTS & Over 2.5',
    matchTime: '21:00',
    confidence: 'High',
    category: 'Admin Special',
    isFree: true,
    isPaid: false,
  },
  {
    id: 7,
    teams: 'Chelsea vs Arsenal',
    odds: '2.20',
    predictionType: 'Over 2.5 Goals',
    matchTime: '20:00',
    confidence: 'Medium',
    category: 'Over 2.5',
    isFree: false,
    isPaid: true,
  },
  {
    id: 8,
    teams: 'Bayern Munich vs Dortmund',
    odds: '1.95',
    predictionType: 'Home Win',
    matchTime: '19:30',
    confidence: 'High',
    category: 'Sure Odd',
    isFree: false,
    isPaid: true,
  },
  {
    id: 9,
    teams: 'PSG vs Lyon',
    odds: '1.70',
    predictionType: 'Over 1.5 Goals',
    matchTime: '21:00',
    confidence: 'High',
    category: 'Over 1.5',
    isFree: false,
    isPaid: true,
  },
  {
    id: 10,
    teams: 'AC Milan vs Inter Milan',
    odds: '2.60',
    predictionType: 'Both Teams to Score',
    matchTime: '20:45',
    confidence: 'Medium',
    category: 'Free Predictions',
    isFree: true,
    isPaid: false,
  },
];

// Load admin-created predictions from localStorage and map to Prediction shape
const STORAGE_KEY_ADMIN_PREDICTIONS = 'adminPredictions';

type CategoryItem = { name: string; icon: any; color: string; isLocked: boolean };
const defaultCategories: CategoryItem[] = [
  { name: 'Sure Odd', icon: Target, color: 'bg-emerald-600', isLocked: true },
  { name: 'Over 1.5', icon: TrendingUp, color: 'bg-green-600', isLocked: true },
  { name: 'Over 2.5', icon: TrendingUp, color: 'bg-green-700', isLocked: true },
  { name: 'Free Predictions', icon: Gift, color: 'bg-blue-600', isLocked: false },
  { name: 'Premium', icon: Lock, color: 'bg-amber-600', isLocked: true },
  { name: 'Admin Special', icon: Target, color: 'bg-purple-600', isLocked: false },
];
const STORAGE_KEY_ADMIN_CATEGORIES = 'adminCategories';

interface PredictionMarketProps {
  onUnlockPrediction: (predictionId: number, categoryName: string, predictions: Prediction[]) => void;
  onAddTip: (predictions: any[], totalOdds: string, category: string) => void;
}

export function PredictionMarket({ onUnlockPrediction, onAddTip }: PredictionMarketProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [adminPredictions, setAdminPredictions] = useState<Prediction[]>([]);
  const [adminCategories, setAdminCategories] = useState<CategoryItem[]>([]);
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);

  // Load admin predictions once when component mounts
  useEffect(() => {
    const mapAdminToPrediction = (raw: any[]): Prediction[] => {
      return (raw as any[]).map((p: any, idx: number) => {
        const isFree = !!p?.isFree;
        const categoryFromAdmin = typeof p?.category === 'string' ? p.category : '';
        const normalizedCategory = isFree
          ? 'Free Predictions'
          : ['Sure Odd', 'Over 1.5', 'Over 2.5', 'Premium'].includes(categoryFromAdmin)
            ? categoryFromAdmin
            : 'Admin Special';

        const confidence = p?.confidence;
        const validConfidence: 'High' | 'Medium' | 'Low' =
          confidence === 'High' || confidence === 'Medium' || confidence === 'Low'
            ? confidence
            : 'Medium';

        return {
          id: Number(p?.id) || Date.now() + idx,
          teams: String(p?.teams || ''),
          odds: String(p?.odds || '1.00'),
          predictionType: String(p?.predictionType || 'Tip'),
          matchTime: String(p?.matchTime || ''),
          confidence: validConfidence,
          category: normalizedCategory,
          isFree,
          isPaid: !isFree,
        } as Prediction;
      });
    };

    const loadAdminPredictions = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_PREDICTIONS) || '[]');
        setAdminPredictions(mapAdminToPrediction(raw));
      } catch {
        setAdminPredictions([]);
      }
    };

    loadAdminPredictions();

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === STORAGE_KEY_ADMIN_PREDICTIONS) {
        loadAdminPredictions();
      }
    };

    const handleCustomUpdate = () => loadAdminPredictions();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') loadAdminPredictions();
    };
    const handleFocus = () => loadAdminPredictions();

    window.addEventListener('storage', handleStorage);
    window.addEventListener('adminPredictionsUpdated', handleCustomUpdate as EventListener);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('adminPredictionsUpdated', handleCustomUpdate as EventListener);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const allPredictions = useMemo(() => {
    // Only show mock predictions if no admin predictions have been added
    if (adminPredictions.length > 0) {
      return adminPredictions;
    }
    return mockPredictions;
  }, [adminPredictions]);

  useEffect(() => {
    const loadCategories = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_ADMIN_CATEGORIES) || '[]');
        const mapped: CategoryItem[] = (raw as any[])
          .filter((c: any) => String(c?.name || '').trim().length > 0)
          .map((c: any) => ({
            name: String(c?.name),
            icon: (c?.isLocked ? Lock : Target),
            color: String(c?.color || 'bg-purple-600'),
            isLocked: !!c?.isLocked,
          }));
        setAdminCategories(mapped);
      } catch {
        setAdminCategories([]);
      }
    };
    loadCategories();
    const handler = () => loadCategories();
    window.addEventListener('adminCategoriesUpdated', handler as EventListener);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('adminCategoriesUpdated', handler as EventListener);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const categories: CategoryItem[] = useMemo(() => {
    const names = new Set(defaultCategories.map((c) => c.name));
    const extras = adminCategories.filter((c) => !names.has(c.name));
    return [...defaultCategories, ...extras];
  }, [adminCategories]);

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((name) => name !== categoryName)
        : [...prev, categoryName]
    );
  };

  const getCategoryPredictions = (categoryName: string) => {
    return allPredictions.filter((p) => p.category === categoryName);
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'High':
        return 'bg-green-500';
      case 'Medium':
        return 'bg-yellow-500';
      case 'Low':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const calculateTotalOdds = (predictions: Prediction[]) => {
    return predictions.reduce((total, pred) => total * parseFloat(pred.odds), 1).toFixed(2);
  };

  const handleSubmitAccumulator = (predictions: any[], totalOdds: string, categoryName: string) => {
    setLoadingCategory(categoryName);
    onAddTip(predictions, totalOdds, categoryName);
    setTimeout(() => {
      setLoadingCategory(null);
    }, 1000);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <h2 className="text-lg sm:text-xl font-bold text-white">Prediction Markets</h2>
      
      <div className="space-y-3 sm:space-y-4">
        {categories.map((category) => {
          const predictions = getCategoryPredictions(category.name);
          const CategoryIcon = category.icon;
          
          if (predictions.length === 0) return null;

          return (
            <div key={category.name} className="space-y-2 w-full">
              <button
                onClick={() => toggleCategory(category.name)}
                className={`w-full ${category.color} text-white p-4 rounded-lg flex items-center gap-2 transition-all duration-300 hover:shadow-lg hover:scale-105 hover:brightness-110`}
              >
                <CategoryIcon className="w-5 h-5" />
                <h3 className="font-bold text-base sm:text-lg">{category.name}</h3>
                {category.isLocked && <Lock className="w-4 h-4 ml-1" />}
                <Badge variant="secondary" className="ml-auto bg-white/20 text-white border-0 text-sm px-2 py-0">
                  {predictions.length} Tips
                </Badge>
                <ChevronDown
                  className={`w-4 h-4 ml-1 transition-transform duration-300 ${
                    expandedCategories.includes(category.name) ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                className={`space-y-2 transition-all duration-300 overflow-hidden ${
                  expandedCategories.includes(category.name)
                    ? 'max-h-[2000px] opacity-100'
                    : 'max-h-0 opacity-0'
                }`}
            >
              {/* Single button containing all predictions in table format */}
              {predictions.length > 0 && (
                <div className="bg-white rounded-md overflow-hidden shadow-md">
                  {category.isLocked && predictions[0].isPaid ? (
                    // Locked category - show unlock button
                    <div className="space-y-2 p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Lock className="w-4 h-4 text-yellow-500" />
                        <h4 className="text-gray-700 font-semibold text-sm">
                          Premium Predictions
                        </h4>
                      </div>

                      <div className="space-y-1 mb-2">
                        {predictions.map((prediction, idx) => (
                          <div key={prediction.id} className="bg-gray-100 rounded px-2 py-1 flex justify-between items-center">
                            <span className="text-gray-600 text-sm">{idx + 1}. Hidden</span>
                            <span className="text-gray-900 font-bold text-sm">{prediction.odds}</span>
                          </div>
                        ))}
                      </div>

                      <Button
                        onClick={() => onUnlockPrediction(predictions[0].id, category.name, predictions)}
                        className="w-full h-10 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold"
                      >
                        Unlock All - TSh 2,000
                      </Button>
                    </div>
                  ) : (
                    // Free category - show all predictions in table (matching tip slip design)
                    <div>
                      {/* Header */}
                      <div className="bg-gradient-to-r from-gray-800 to-black p-2 flex justify-between items-center">
                        <div>
                          <h3 className="text-white font-bold text-sm">{category.name}</h3>
                          <p className="text-gray-300 text-[10px]">{predictions.length} selections</p>
                        </div>
                        {!category.isLocked && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-green-500 text-green-950">
                            Free
                          </span>
                        )}
                      </div>

                      {/* Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-100 border-b border-gray-300">
                            <tr>
                              <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">#</th>
                              <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">Match</th>
                              <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">Tip</th>
                              <th className="text-center py-1 px-2 text-[9px] font-semibold text-gray-700">Odds</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {predictions.map((prediction, idx) => (
                              <tr key={prediction.id} className="hover:bg-gray-50 transition-colors">
                                <td className="py-1 px-2 text-[9px] text-gray-900 font-medium">{idx + 1}</td>
                                <td className="py-1 px-2 text-[9px] text-gray-900">{prediction.teams}</td>
                                <td className="py-1 px-2 text-[9px] text-gray-900">{prediction.predictionType}</td>
                                <td className="py-1 px-2 text-[9px] text-center text-gray-900 font-semibold">{prediction.odds}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Footer */}
                      <div className="bg-gray-50 border-t border-gray-300 p-1.5 flex justify-between items-center">
                        <span className="text-gray-700 text-[10px] font-semibold">Total Odds:</span>
                        <span className="text-green-600 text-sm font-bold">{calculateTotalOdds(predictions)}x</span>
                      </div>

                      {/* Submit Button */}
                      {predictions.length > 1 && (
                        <div className="p-2 bg-white border-t border-gray-200">
                          <Button
                            onClick={() => handleSubmitAccumulator(predictions, calculateTotalOdds(predictions), category.name)}
                            disabled={loadingCategory === category.name}
                            className="w-full h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {loadingCategory === category.name ? (
                              <span className="flex items-center justify-center gap-1">
                                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Adding...
                              </span>
                            ) : (
                              'Add to My Tips'
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
