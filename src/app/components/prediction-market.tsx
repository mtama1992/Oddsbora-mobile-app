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
  onUnlockPrediction: (predictionId: number) => void;
  onAddTip: (predictions: any[], totalOdds: string, category: string) => void;
}

export function PredictionMarket({ onUnlockPrediction, onAddTip }: PredictionMarketProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [adminPredictions, setAdminPredictions] = useState<Prediction[]>([]);
  const [adminCategories, setAdminCategories] = useState<CategoryItem[]>([]);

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
    return [...mockPredictions, ...adminPredictions];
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

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Prediction Markets</h2>
      
      <div className="flex flex-wrap gap-4">
        {categories.map((category) => {
          const predictions = getCategoryPredictions(category.name);
          const CategoryIcon = category.icon;
          
          if (predictions.length === 0) return null;

          return (
            <div key={category.name} className="space-y-2 flex-1 min-w-[200px] max-w-xs">
              <button
                onClick={() => toggleCategory(category.name)}
                className={`w-full ${category.color} text-white p-2 rounded-lg flex items-center gap-2 transition-all duration-300 hover:shadow-lg`}
              >
                <CategoryIcon className="w-4 h-4" />
                <h3 className="font-bold text-sm">{category.name}</h3>
                {category.isLocked && <Lock className="w-3 h-3 ml-1" />}
                <Badge variant="secondary" className="ml-auto bg-white/20 text-white border-0 text-xs px-2 py-0">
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
                <div className="bg-gray-800 rounded-lg p-2 border border-gray-700">
                  {category.isLocked && predictions[0].isPaid ? (
                    // Locked category - show unlock button
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 mb-2">
                        <Lock className="w-3 h-3 text-yellow-500" />
                        <h4 className="text-gray-400 font-semibold text-xs">
                          Premium Predictions
                        </h4>
                      </div>

                      <div className="space-y-1 mb-2">
                        {predictions.map((prediction, idx) => (
                          <div key={prediction.id} className="bg-gray-900 rounded px-2 py-1 flex justify-between items-center">
                            <span className="text-gray-400 text-xs">{idx + 1}. Hidden</span>
                            <span className="text-white font-bold text-xs">{prediction.odds}</span>
                          </div>
                        ))}
                      </div>

                      <Button
                        onClick={() => onUnlockPrediction(predictions[0].id)}
                        className="w-full h-9 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-semibold"
                      >
                        Unlock All - TSh 2,000
                      </Button>
                    </div>
                  ) : (
                    // Free category - show all predictions in table
                    <div className="space-y-1">
                      {/* Table Header */}
                      <div className="grid grid-cols-12 gap-1 text-[10px] font-semibold text-gray-400 pb-1 border-b border-gray-700">
                        <div className="col-span-5">Match</div>
                        <div className="col-span-3">Tip</div>
                        <div className="col-span-2 text-center">Odds</div>
                        <div className="col-span-2 text-center">Conf.</div>
                      </div>

                      {/* Table Rows */}
                      {predictions.map((prediction, idx) => (
                        <div key={prediction.id} className="grid grid-cols-12 gap-1 items-center text-[10px] py-1 border-b border-gray-700/50 last:border-0 hover:bg-gray-700/30 transition-colors">
                          <div className="col-span-5">
                            <div className="text-white font-semibold leading-tight text-[10px]">{prediction.teams}</div>
                            <div className="text-gray-400 text-[9px] mt-0.5">⏰ {prediction.matchTime}</div>
                          </div>
                          <div className="col-span-3">
                            <span className="text-green-400 font-semibold bg-gray-900 px-1 py-0.5 rounded text-[9px]">
                              {prediction.predictionType}
                            </span>
                          </div>
                          <div className="col-span-2 text-center">
                            <span className="text-white font-bold text-[11px]">{prediction.odds}</span>
                          </div>
                          <div className="col-span-2 text-center">
                            <span
                              className={`${getConfidenceColor(
                                prediction.confidence
                              )} text-white text-[9px] px-1 py-0.5 rounded font-semibold`}
                            >
                              {prediction.confidence}
                            </span>
                          </div>
                        </div>
                      ))}

                      {/* Total Odds Display */}
                      {predictions.length > 1 && (
                        <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-lg p-2 mt-2 border border-blue-500">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-blue-200 font-semibold text-[10px]">Total Accumulator:</span>
                            <span className="text-white font-bold text-sm">{calculateTotalOdds(predictions)}x</span>
                          </div>
                          <Button
                            onClick={() => onAddTip(predictions, calculateTotalOdds(predictions), category.name)}
                            className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                          >
                            Submit Accumulator
                          </Button>
                        </div>
                      )}

                      {/* Free indicator */}
                      <div className="flex items-center justify-center gap-1 mt-1 pt-1 border-t border-gray-700">
                        <Gift className="w-3 h-3 text-green-400" />
                        <span className="text-green-400 text-[10px] font-semibold">Free Predictions</span>
                      </div>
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
