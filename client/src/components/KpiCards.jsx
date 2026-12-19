import { CheckCircle2, AlertOctagon, Flame, Clock } from 'lucide-react';

export default function KpiCards({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'System Health',
      value: `${stats.operationalPct}%`,
      sub: `${stats.operationalServices} of ${stats.totalServices} operational`,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50'
    },
    {
      label: 'Active Incidents',
      value: stats.activeIncidents,
      sub: `${stats.totalIncidents} total logged`,
      icon: AlertOctagon,
      accent: 'text-amber-600 bg-amber-50'
    },
    {
      label: 'Critical Alerts',
      value: stats.criticalIncidents,
      sub: `${stats.majorOutageServices} service(s) in outage`,
      icon: Flame,
      accent: 'text-rose-600 bg-rose-50'
    },
    {
      label: 'Avg Resolution (MTTR)',
      value: stats.avgResolutionTime ? `${stats.avgResolutionTime} min` : '--',
      sub: `${stats.resolvedIncidents} resolved incident(s)`,
      icon: Clock,
      accent: 'text-sky-600 bg-sky-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {card.label}
              </span>
              <span className={`rounded-lg p-2 ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">{card.value}</div>
            <div className="mt-1 text-xs text-slate-500">{card.sub}</div>
          </div>
        );
      })}
    </div>
  );
}
