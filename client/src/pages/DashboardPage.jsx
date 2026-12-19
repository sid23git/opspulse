import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import KpiCards from '../components/KpiCards';
import { ServiceStatusBadge, SeverityBadge, IncidentStatusBadge } from '../components/StatusBadge';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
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
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeIncidents = incidents.filter((i) => i.status !== 'Resolved');
  const hasOutage = stats?.majorOutageServices > 0;
  const hasDegraded = stats?.degradedServices > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Operations Overview
          </h1>
          <p className="text-sm text-slate-500">
            Real-time service health and automated incident status tracking.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Failed to load dashboard: {error}
        </div>
      )}

      {!loading && stats && (
        <div
          className={`flex items-center justify-between rounded-xl border px-5 py-4 ${
            hasOutage
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : hasDegraded
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {hasOutage || hasDegraded ? (
              <AlertTriangle className="h-5 w-5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            )}
            <div>
              <div className="text-sm font-semibold">
                {hasOutage
                  ? 'Major Service Outage Detected'
                  : hasDegraded
                  ? 'Partial Service Degradation'
                  : 'All Monitored Systems Operational'}
              </div>
              <div className="text-xs opacity-80">
                {stats.activeIncidents === 0
                  ? 'No active incidents across monitored services.'
                  : `${stats.activeIncidents} active incident(s) currently being tracked.`}
              </div>
            </div>
          </div>

          <Link
            to="/incidents"
            className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
          >
            View incidents <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : (
        <KpiCards stats={stats} />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Monitored Services</h2>
            <Link to="/services" className="text-xs font-medium text-emerald-700 hover:underline">
              Manage services
            </Link>
          </div>

          {services.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No services configured yet. Add one on the Services page.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {services.map((svc) => (
                <div key={svc._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-slate-900">{svc.name}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                        {svc.environment}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500">{svc.description}</p>
                  </div>
                  <ServiceStatusBadge status={svc.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Active Incidents ({activeIncidents.length})
            </h2>
            <Link to="/incidents" className="text-xs font-medium text-emerald-700 hover:underline">
              All incidents
            </Link>
          </div>

          {activeIncidents.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No open incidents. Everything is healthy.
            </div>
          ) : (
            <div className="space-y-3">
              {activeIncidents.map((inc) => (
                <Link
                  key={inc._id}
                  to={`/incidents/${inc._id}`}
                  className="block rounded-lg border border-slate-200 p-3.5 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{inc.title}</span>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={inc.severity} />
                      <IncidentStatusBadge status={inc.status} />
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-600">{inc.description}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Service: {inc.service?.name || 'Unknown'}</span>
                    <span>{new Date(inc.createdAt).toLocaleString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
