import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api/jobs';
const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected'];

const getToday = () => new Date().toISOString().slice(0, 10);

const createEmptyForm = () => ({
  company: '',
  role: '',
  status: 'Applied',
  location: '',
  appliedDate: getToday(),
  jobLink: '',
  notes: '',
});

function getSafeUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/.test(trimmed)) return `https://${trimmed}`;
  return '';
}

function App() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load job applications');
      }
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot reach the backend. Make sure "node server/index.js" is running in your first terminal.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(''), 3500);
    return () => clearTimeout(timer);
  }, [successMsg]);

  const stats = useMemo(() => {
    const counts = { Total: jobs.length, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
    for (const job of jobs) {
      if (counts[job.status] !== undefined) counts[job.status] += 1;
    }
    return counts;
  }, [jobs]);

  const visibleJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const matchesSearch =
        !query ||
        (job.company || '').toLowerCase().includes(query) ||
        (job.role || '').toLowerCase().includes(query) ||
        (job.location || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [jobs, statusFilter, searchTerm]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!form.company.trim() || !form.role.trim()) {
      setError('Company name and Job role are required.');
      return;
    }

    setSubmitting(true);
    const isEditing = Boolean(editingId);
    const url = isEditing ? `${API_BASE}/${editingId}` : API_BASE;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: form.company.trim(),
          role: form.role.trim(),
          status: form.status,
          location: form.location.trim(),
          appliedDate: form.appliedDate || getToday(),
          jobLink: form.jobLink.trim(),
          notes: form.notes.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not save application.');
      }

      if (isEditing) {
        setJobs((prev) => prev.map((item) => (item._id === editingId ? data : item)));
        setSuccessMsg('Application updated.');
      } else {
        setJobs((prev) => [data, ...prev]);
        setSuccessMsg('Application added.');
      }

      setEditingId(null);
      setForm(createEmptyForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(job) {
    setError('');
    setSuccessMsg('');
    setEditingId(job._id);
    setForm({
      company: job.company || '',
      role: job.role || '',
      status: job.status || 'Applied',
      location: job.location || '',
      appliedDate: job.appliedDate || getToday(),
      jobLink: job.jobLink || '',
      notes: job.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setForm(createEmptyForm());
    setError('');
  }

  async function handleQuickStatus(jobId, newStatus) {
    setError('');
    try {
      const res = await fetch(`${API_BASE}/${jobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const updated = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(updated.message || 'Could not update status.');

      setJobs((prev) => prev.map((item) => (item._id === jobId ? updated : item)));
      setSuccessMsg(`Status changed to ${newStatus}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(job) {
    const confirmed = window.confirm(`Delete "${job.role}" at ${job.company}?`);
    if (!confirmed) return;

    setError('');
    try {
      const res = await fetch(`${API_BASE}/${job._id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not delete application.');

      setJobs((prev) => prev.filter((item) => item._id !== job._id));
      if (editingId === job._id) {
        setEditingId(null);
        setForm(createEmptyForm());
      }
      setSuccessMsg('Application deleted.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div>
            <h1>Job Application Tracker</h1>
            <p className="subtitle">Track every role, interview, and status in one place</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadJobs}>
            Refresh
          </button>
        </header>

        <section className="stats-grid" aria-label="Application summary">
          {Object.entries(stats).map(([label, count]) => (
            <div key={label} className={`stat-card stat-${label.toLowerCase()}`}>
              <span className="stat-label">{label}</span>
              <strong className="stat-value">{count}</strong>
            </div>
          ))}
        </section>

        {error && (
          <div className="banner banner-error" role="alert">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="banner banner-success" role="status">
            {successMsg}
          </div>
        )}

        <section className="card">
          <h2>{editingId ? 'Edit Application' : 'Add New Application'}</h2>
          <form onSubmit={handleSubmit} className="job-form">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="company">Company *</label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  placeholder="e.g. Deloitte"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="role">Job Role *</label>
                <input
                  id="role"
                  name="role"
                  type="text"
                  placeholder="e.g. Data Analyst Intern"
                  value={form.role}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={form.status} onChange={handleChange}>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="e.g. Hyderabad / Remote"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="appliedDate">Applied Date</label>
                <input
                  id="appliedDate"
                  name="appliedDate"
                  type="date"
                  value={form.appliedDate}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="jobLink">Job Link</label>
                <input
                  id="jobLink"
                  name="jobLink"
                  type="text"
                  placeholder="https://company.com/careers/..."
                  value={form.jobLink}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                rows="2"
                placeholder="Referral details, assessment date, follow-up reminders..."
                value={form.notes}
                onChange={handleChange}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Add Application'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div className="list-header">
            <h2>Applications ({visibleJobs.length})</h2>
            <div className="filters">
              <input
                type="search"
                className="search-input"
                placeholder="Search company, role, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search applications"
              />
              <div className="pill-group" role="group" aria-label="Filter by status">
                {['All', ...STATUS_OPTIONS].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`pill ${statusFilter === status ? 'pill-active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <p className="empty-state">Loading applications...</p>
          ) : visibleJobs.length === 0 ? (
            <p className="empty-state">
              {jobs.length === 0
                ? 'No applications yet. Add your first job using the form above!'
                : 'No applications match your current search or filter.'}
            </p>
          ) : (
            <div className="jobs-list">
              {visibleJobs.map((job) => {
                const safeLink = getSafeUrl(job.jobLink);
                return (
                  <article key={job._id} className="job-card">
                    <div className="job-main">
                      <div className="job-title-row">
                        <h3>{job.role}</h3>
                        <span className={`badge badge-${(job.status || 'Applied').toLowerCase()}`}>
                          {job.status}
                        </span>
                      </div>
                      <p className="job-meta">
                        <strong>{job.company}</strong>
                        {job.location ? ` · ${job.location}` : ''}
                        {job.appliedDate ? ` · Applied ${job.appliedDate}` : ''}
                      </p>
                      {job.notes && <p className="job-notes">{job.notes}</p>}
                      {safeLink && (
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="job-link"
                        >
                          View Job
                        </a>
                      )}
                    </div>

                    <div className="job-actions">
                      <select
                        className="status-select"
                        aria-label={`Change status for ${job.company}`}
                        value={job.status}
                        onChange={(e) => handleQuickStatus(job._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleEdit(job)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(job)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
