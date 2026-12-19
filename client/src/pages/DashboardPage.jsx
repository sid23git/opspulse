import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, AlertTriangle, CheckCircle2, ArrowRight, Plus, X, Zap } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import KpiCards from '../components/KpiCards';
import { HealthDonutCard, SeverityChartCard, ServiceUptimeBar } from '../components/AnalyticsWidgets';
import { ServiceStatusBadge, SeverityBadge, IncidentStatusBadge } from '../components/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastSynced, setLastSynced] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [severity, setSeverity] = useState('Critical');
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [statsRes, servicesRes, incidentsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/services'),
        api.get('/incidents')
      ]);
      setStats(statsRes.data);
      setServices(servicesRes.data);
      setIncidents(incidentsRes.data);
      setLastSynced(new Date());
      if (servicesRes.data.length > 0) {
        setServiceId((prev) => prev || servicesRes.data[0]._id);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(() => loadDashboard(true), 30000);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  const handleQuickReport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/incidents', { title, description, service: serviceId, severity });
      toast.success('Incident logged! Service health updated automatically.');
      setTitle('');
      setDescription('');
      setSeverity('Critical');
      setModalOpen(false);
      await loadDashboard(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const activeIncidents = incidents.filter((i) => i.status !== 'Resolved');
  const hasOutage = stats?.majorOutageServices > 0;
  const hasDegraded = stats?.degradedServices > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Operations Command Center
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live 30s sync
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Real-time service telemetry, 30-day uptime bars, and automated incident status sync.
            {lastSynced && (
              <span className="ml-2 font-mono text-xs text-slate-400 dark:text-slate-500">
                (Synced {lastSynced.toLocaleTimeString()})
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadDashboard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {user ? (
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-500/20 hover:bg-rose-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Report Incident
            </button>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Zap className="h-3.5 w-3.5" />
              Sign in to manage
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          Failed to load dashboard: {error}
        </div>
      )}

      {!loading && stats && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-4 ${
            hasOutage
              ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200'
              : hasDegraded
              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-3">
            {hasOutage || hasDegraded ? (
              <AlertTriangle className="h-5 w-5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            )}
            <div>
              <div className="text-sm font-bold">
                {hasOutage
                  ? 'Major Service Outage Detected'
                  : hasDegraded
                  ? 'Partial Service Degradation'
                  : 'All Monitored Systems Operational'}
              </div>
              <div className="text-xs opacity-80">
                {stats.activeIncidents === 0
                  ? 'Zero active incidents across monitored infrastructure.'
                  : `${stats.activeIncidents} active incident(s) currently under engineering response.`}
              </div>
            </div>
          </div>

          <Link
            to="/incidents"
            className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
          >
            Open incident log <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          ))}
        </div>
      ) : (
        <>
          <KpiCards stats={stats} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <HealthDonutCard stats={stats} />
            <SeverityChartCard incidents={incidents} />
          </div>
        </>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Service Health &amp; 30-Day Uptime
            </h2>
            <Link to="/services" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">
              Manage services
            </Link>
          </div>

          {services.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No services configured yet. Add one on the Services page.
            </p>
          ) : (
            <div className="space-y-4">
              {services.map((svc) => {
                const svcIncidents = incidents.filter(
                  (i) => (i.service?._id || i.service) === svc._id
                ).length;
                return (
                  <div
                    key={svc._id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {svc.name}
                          </span>
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {svc.environment}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {svc.description}
                        </p>
                      </div>
                      <ServiceStatusBadge status={svc.status} />
                    </div>
                    <ServiceUptimeBar status={svc.status} incidentCount={svcIncidents} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Active Incidents ({activeIncidents.length})
            </h2>
            <Link to="/incidents" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">
              View all ({incidents.length})
            </Link>
          </div>

          {activeIncidents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-14 text-center dark:border-slate-800">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-white">
                All Clear
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No active incidents right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeIncidents.map((inc) => (
                <Link
                  key={inc._id}
                  to={`/incidents/${inc._id}`}
                  className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-500/40 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-emerald-500/40 dark:hover:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{inc.title}</span>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={inc.severity} />
                      <IncidentStatusBadge status={inc.status} />
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">{inc.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span>
                      Service: <strong className="text-slate-800 dark:text-slate-200">{inc.service?.name || 'Unknown'}</strong>
                    </span>
                    <span className="font-mono">{new Date(inc.createdAt).toLocaleString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Report New Incident
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleQuickReport} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Incident Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Redis cluster connection timeout"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Impacted Service</label>
                  <select
                    required
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {services.map((s) => (
                      <option key={s._id} value={s._id}>{s.name} ({s.environment})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="Critical">Critical (Major Outage)</option>
                    <option value="High">High (Degraded)</option>
                    <option value="Medium">Medium (Degraded)</option>
                    <option value="Low">Low (Minor)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Impact &amp; Symptoms</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe error rates, affected regions, and customer impact..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !serviceId}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  {submitting ? 'Logging...' : 'Trigger Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
