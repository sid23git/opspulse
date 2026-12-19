import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Send, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ServiceStatusBadge, SeverityBadge, IncidentStatusBadge } from '../components/StatusBadge';

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [nextStatus, setNextStatus] = useState('Monitoring');
  const [submitting, setSubmitting] = useState(false);

  const loadIncident = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/incidents/${id}`);
      setIncident(res.data);
      setNextStatus(res.data.status === 'Resolved' ? 'Resolved' : 'Monitoring');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIncident();
  }, [loadIncident]);

  const handlePostUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/incidents/${id}/updates`, {
        message,
        status: nextStatus
      });
      setIncident(res.data);
      setMessage('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await api.delete(`/incidents/${id}`);
      navigate('/incidents');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />;
  }

  if (!incident) {
    return (
      <div className="space-y-4">
        <Link to="/incidents" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to incidents
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error || 'Incident not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/incidents" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to incidents
        </Link>
        {user && (
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Incident
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={incident.severity} />
              <IncidentStatusBadge status={incident.status} />
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{incident.title}</h1>
            <p className="mt-2 text-sm text-slate-600">{incident.description}</p>
          </div>

          {incident.service && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-right">
              <div className="text-[11px] font-medium uppercase text-slate-500">Linked Service</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{incident.service.name}</div>
              <div className="mt-1.5">
                <ServiceStatusBadge status={incident.service.status} />
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>Reported by: <strong className="text-slate-700">{incident.createdBy?.name || 'Engineer'}</strong></span>
          <span>Opened: {new Date(incident.createdAt).toLocaleString()}</span>
          {incident.resolvedAt && (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <Clock className="h-3.5 w-3.5" />
              Resolved in {incident.durationMinutes} min ({new Date(incident.resolvedAt).toLocaleString()})
            </span>
          )}
        </div>
      </div>

      {user ? (
        <form
          onSubmit={handlePostUpdate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900">Post Timeline Update</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write an investigation update or resolution summary..."
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none md:col-span-3"
            />
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="Investigating">Investigating</option>
              <option value="Identified">Identified</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Resolved">Resolved (Restore Service)</option>
            </select>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Posting...' : 'Post Update'}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <Link to="/auth" className="font-semibold text-emerald-700 underline">Sign in</Link> to post timeline updates or resolve this incident.
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Incident Timeline ({incident.updates?.length || 0})
        </h2>
        <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
          {[...(incident.updates || [])].reverse().map((entry, idx) => (
            <li key={entry._id || idx} className="relative">
              <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-slate-900" />
              <div className="flex flex-wrap items-center gap-2">
                {entry.status && <IncidentStatusBadge status={entry.status} />}
                <span className="text-xs text-slate-500">
                  {new Date(entry.createdAt).toLocaleString()}
                </span>
                <span className="text-xs text-slate-400">
                  by {entry.createdBy?.name || 'Engineer'}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-800">{entry.message}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
