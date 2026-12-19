const SERVICE_STYLES = {
  Operational: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Degraded: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'Major Outage': 'bg-rose-50 text-rose-700 ring-rose-600/20'
};

const SERVICE_DOTS = {
  Operational: 'bg-emerald-500',
  Degraded: 'bg-amber-500',
  'Major Outage': 'bg-rose-500 animate-pulse'
};

const SEVERITY_STYLES = {
  Critical: 'bg-rose-100 text-rose-800 ring-rose-600/20',
  High: 'bg-orange-100 text-orange-800 ring-orange-600/20',
  Medium: 'bg-amber-100 text-amber-800 ring-amber-600/20',
  Low: 'bg-slate-100 text-slate-700 ring-slate-500/20'
};

const INCIDENT_STATUS_STYLES = {
  Investigating: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Identified: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Monitoring: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
};

export function ServiceStatusBadge({ status }) {
  const style = SERVICE_STYLES[status] || SERVICE_STYLES.Operational;
  const dot = SERVICE_DOTS[status] || SERVICE_DOTS.Operational;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style}`}>
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.Low;
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {severity}
    </span>
  );
}

export function IncidentStatusBadge({ status }) {
  const style = INCIDENT_STATUS_STYLES[status] || INCIDENT_STATUS_STYLES.Investigating;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      {status}
    </span>
  );
}
