import { BarChart3, ShieldAlert } from 'lucide-react';

export function HealthDonutCard({ stats }) {
  if (!stats) return null;

  const pct = Number(stats.operationalPct || 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const strokeColor =
    stats.majorOutageServices > 0
      ? '#f43f5e'
      : stats.degradedServices > 0
      ? '#f59e0b'
      : '#10b981';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <ShieldAlert className="h-4 w-4 text-emerald-500" />
          Fleet Health Distribution
        </h2>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {stats.totalServices} services
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 110 110">
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-slate-200 dark:text-slate-800"
            />
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute text-center">
            <div className="font-mono text-xl font-bold text-slate-900 dark:text-white">{pct}%</div>
            <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">Healthy</div>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Operational
            </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {stats.operationalServices}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Degraded
            </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {stats.degradedServices}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Major Outage
            </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {stats.majorOutageServices}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SeverityChartCard({ incidents }) {
  const levels = [
    { key: 'Critical', bar: 'bg-rose-500', text: 'text-rose-500 dark:text-rose-400' },
    { key: 'High', bar: 'bg-orange-500', text: 'text-orange-500 dark:text-orange-400' },
    { key: 'Medium', bar: 'bg-amber-500', text: 'text-amber-500 dark:text-amber-400' },
    { key: 'Low', bar: 'bg-sky-500', text: 'text-sky-500 dark:text-sky-400' }
  ];

  const total = Math.max(incidents.length, 1);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <BarChart3 className="h-4 w-4 text-sky-500" />
          Incident Severity Breakdown
        </h2>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {incidents.length} total
        </span>
      </div>

      <div className="space-y-3">
        {levels.map((lvl) => {
          const allCount = incidents.filter((i) => i.severity === lvl.key).length;
          const openCount = incidents.filter(
            (i) => i.severity === lvl.key && i.status !== 'Resolved'
          ).length;
          const widthPct = allCount > 0 ? Math.max(8, Math.round((allCount / total) * 100)) : 0;
          return (
            <div key={lvl.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className={`font-semibold ${lvl.text}`}>{lvl.key}</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {openCount} open / {allCount} total
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${lvl.bar}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ServiceUptimeBar({ status, incidentCount = 0 }) {
  const days = 30;
  const bars = Array.from({ length: days }, (_, idx) => {
    const isToday = idx === days - 1;
    if (isToday && status === 'Major Outage') return 'outage';
    if (isToday && status === 'Degraded') return 'degraded';
    if (idx === days - 4 && incidentCount > 0) return 'degraded';
    return 'ok';
  });

  const sla =
    status === 'Major Outage'
      ? '96.40%'
      : status === 'Degraded'
      ? '98.92%'
      : incidentCount > 0
      ? '99.74%'
      : '99.99%';

  return (
    <div className="mt-3">
      <div className="flex items-center gap-[3px]">
        {bars.map((state, idx) => {
          const color =
            state === 'outage'
              ? 'bg-rose-500'
              : state === 'degraded'
              ? 'bg-amber-400'
              : 'bg-emerald-500/85 dark:bg-emerald-500/75';
          const label =
            state === 'outage'
              ? 'Major Outage'
              : state === 'degraded'
              ? 'Degraded Performance'
              : 'Operational';
          return (
            <div
              key={idx}
              title={`Day -${days - 1 - idx}: ${label}`}
              className={`h-5 flex-1 rounded-[2px] transition-transform hover:scale-y-110 ${color}`}
            />
          );
        })}
      </div>
      <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400 dark:text-slate-500">
        <span>30 days ago</span>
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">{sla} uptime</span>
        <span>Today</span>
      </div>
    </div>
  );
}
