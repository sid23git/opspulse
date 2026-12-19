import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, AlertTriangle } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge, IncidentStatusBadge } from '../components/StatusBadge';

export default function IncidentsPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');

  // Create form
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [severity, setSeverity] = useState('High');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/services').then((res) => {
      setServices(res.data);
      if (res.data.length > 0) {
        setServiceId((prev) => prev || res.data[0]._id);
      }
    }).catch(() => {});
  }, []);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (severityFilter) params.severity = severityFilter;
      if (serviceFilter) params.service = serviceFilter;
      const res = await api.get('/incidents', { params });
      setIncidents(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, severityFilter, serviceFilter]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/incidents', {
        title,
        description,
        service: serviceId,
        severity
      });
      setTitle('');
      setDescription('');
      setSeverity('High');
      setShowForm(false);
      await loadIncidents();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Incidents</h1>
          <p className="text-sm text-slate-500">
            Log outages, filter by severity or service, and track resolution timelines.
          </p>
        </div>

        {user ? (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Report Incident'}
          </button>
        ) : (
          <Link
            to="/auth"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Sign in to report incident
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {showForm && user && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-slate-900">Log New Incident</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Incident title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none md:col-span-2"
            />
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Critical">Critical (Major Outage)</option>
              <option value="High">High (Degraded)</option>
              <option value="Medium">Medium (Degraded)</option>
              <option value="Low">Low (No status change)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <select
              required
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {services.length === 0 && <option value="">Create a service first</option>}
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.environment})
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe impact and symptoms..."
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none md:col-span-2"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !serviceId}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or description..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="Investigating">Investigating</option>
          <option value="Identified">Identified</option>
          <option value="Monitoring">Monitoring</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Services</option>
          {services.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : incidents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700">No matching incidents</p>
          <p className="text-xs text-slate-500">Adjust your filters or report a new incident.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <Link
              key={inc._id}
              to={`/incidents/${inc._id}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:bg-slate-50/70"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{inc.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{inc.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={inc.severity} />
                  <IncidentStatusBadge status={inc.status} />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Service: <strong className="text-slate-700">{inc.service?.name || 'Unknown'}</strong>
                  {inc.durationMinutes ? ` | Resolved in ${inc.durationMinutes} min` : ''}
                </span>
                <span>
                  {inc.updates?.length || 0} timeline update(s) | {new Date(inc.createdAt).toLocaleString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
