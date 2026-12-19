import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Server } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ServiceStatusBadge } from '../components/StatusBadge';

export default function ServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [environment, setEnvironment] = useState('Production');
  const [submitting, setSubmitting] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/services', { name, description, environment });
      setName('');
      setDescription('');
      setEnvironment('Production');
      await loadServices();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      await api.patch(`/services/${id}`, { status });
      await loadServices();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id, svcName) => {
    if (!window.confirm(`Delete "${svcName}" and all linked incidents?`)) return;
    setError('');
    try {
      await api.delete(`/services/${id}`);
      await loadServices();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Monitored Services</h1>
        <p className="text-sm text-slate-500">
          Register cloud services and track their health across Production and Staging.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {user ? (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Plus className="h-4 w-4 text-emerald-600" />
            Add New Service
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Service name (e.g. Search API)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none md:col-span-2"
            />
            <div className="flex gap-2">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="Production">Production</option>
                <option value="Staging">Staging</option>
              </select>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <Link to="/auth" className="font-semibold text-emerald-700 underline">
            Sign in
          </Link>{' '}
          to create, edit, or delete services.
        </div>
      )}

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Server className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700">No services yet</p>
          <p className="text-xs text-slate-500">Add your first service above to begin monitoring.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{svc.name}</h3>
                    <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                      {svc.environment}
                    </span>
                  </div>
                  <ServiceStatusBadge status={svc.status} />
                </div>
                <p className="mt-3 text-sm text-slate-600">{svc.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>Owner: {svc.owner?.name || 'System'}</span>
                {user && (
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Update service status"
                      value={svc.status}
                      onChange={(e) => handleStatusChange(svc._id, e.target.value)}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
                    >
                      <option value="Operational">Operational</option>
                      <option value="Degraded">Degraded</option>
                      <option value="Major Outage">Major Outage</option>
                    </select>
                    <button
                      onClick={() => handleDelete(svc._id, svc.name)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete service"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
