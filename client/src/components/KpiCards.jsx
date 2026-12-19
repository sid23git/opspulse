import { CheckCircle2, AlertOctagon, Flame, Clock } from 'lucide-react';

export default function KpiCards({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'System Health',
      value: `${stats.operationalPct}%`,
      sub: `${stats.operationalServices} of ${stats.totalServices} operational`,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15',
      border: 'hover:border-emerald-500/40'
    },
    {
      label: 'Active Incidents',
      value: stats.activeIncidents,
      sub: `${stats.totalIncidents} total logged`,
      icon: AlertOctagon,
      accent: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15',
      border: 'hover:border-amber-500/40'
    },
    {
      label: 'Critical Alerts',
      value: stats.criticalIncidents,
      sub: `${stats.majorOutageServices} service(s) in outage`,
      icon: Flame,
      accent: 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-500/15',
      border: 'hover:border-rose-500/40'
    },
    {
      label: 'Avg Resolution (MTTR)',
      value: stats.avgResolutionTime ? `${stats.avgResolutionTime} min` : '--',
      sub: `${stats.resolvedIncidents} resolved incident(s)`,
      icon: Clock,
      accent: 'text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-500/15',
      border: 'hover:border-sky-500/40'
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition dark:border-slate-800 dark:bg-slate-900/80 ${card.border}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <span className={`rounded-xl p-2 ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</div>
          </div>
        );
      })}
    </div>
  );
}
