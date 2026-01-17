import { TrendingUp, Target, Award, Users } from 'lucide-react';

export function StatsBar() {
  const stats = [
    { icon: Target, label: 'Win Rate', value: '87%', color: 'text-green-400' },
    { icon: Award, label: 'Total Tips', value: '1,250+', color: 'text-yellow-400' },
    { icon: Users, label: 'Active Users', value: '5,000+', color: 'text-blue-400' },
    { icon: TrendingUp, label: 'This Week', value: '+24', color: 'text-purple-400' },
  ];

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="grid grid-cols-4 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="text-center">
              <Icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
              <p className="text-white font-bold text-sm mb-0.5">{stat.value}</p>
              <p className="text-gray-400 text-[10px] leading-tight">{stat.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
