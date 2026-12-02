/**
 * Admin dashboard showing campus statistics, post moderation controls, and registered users.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HelpCircle, PackageCheck, ShieldAlert, Trash2, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { formatDate } from '../api/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('items');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([api.get('/admin/stats'), api.get('/admin/users'), api.get('/items')])
      .then(([statsRes, usersRes, itemsRes]) => {
        if (cancelled) return;
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setItems(itemsRes.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load admin dashboard.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDeleteItem(item) {
    if (!window.confirm(`Remove "${item.title}" from the noticeboard?`)) return;

    setDeletingId(item._id);
    setError('');
    try {
      await api.delete(`/items/${item._id}`);
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      const refreshedStats = await api.get('/admin/stats');
      setStats(refreshedStats.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete item.'));
    } finally {
      setDeletingId('');
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading admin overview..." />;
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted-text">
            Monitor campus Lost &amp; Found activity, review users, and moderate inappropriate posts.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <section className="stats-grid">
          <div className="stat-card stat-lost">
            <div className="stat-icon">
              <HelpCircle size={20} />
            </div>
            <div>
              <span className="stat-label">Total Lost</span>
              <strong className="stat-value">{stats.totalLost}</strong>
            </div>
          </div>

          <div className="stat-card stat-found">
            <div className="stat-icon">
              <PackageCheck size={20} />
            </div>
            <div>
              <span className="stat-label">Total Found</span>
              <strong className="stat-value">{stats.totalFound}</strong>
            </div>
          </div>

          <div className="stat-card stat-resolved">
            <div className="stat-icon">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <span className="stat-label">Resolved</span>
              <strong className="stat-value">{stats.totalResolved}</strong>
            </div>
          </div>

          <div className="stat-card stat-users">
            <div className="stat-icon">
              <Users size={20} />
            </div>
            <div>
              <span className="stat-label">Users / Claims</span>
              <strong className="stat-value">
                {stats.totalUsers} <small>/ {stats.totalClaims} claims</small>
              </strong>
            </div>
          </div>
        </section>
      )}

      <div className="admin-tabs">
        <button
          type="button"
          className={`pill ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          <ShieldAlert size={15} />
          All Posts ({items.length})
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={15} />
          Registered Users ({users.length})
        </button>
      </div>

      {activeTab === 'items' ? (
        <div className="panel-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Posted By</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-empty">
                      No items on the noticeboard.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <Link to={`/items/${item._id}`} className="table-link">
                          {item.title}
                        </Link>
                        <div className="table-sub">{item.location}</div>
                      </td>
                      <td>
                        <TypeBadge type={item.type} />
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div>{item.postedBy?.name || 'Unknown'}</div>
                        <div className="table-sub">{item.postedBy?.email}</div>
                      </td>
                      <td>{formatDate(item.date)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteItem(item)}
                          disabled={deletingId === item._id}
                        >
                          <Trash2 size={14} />
                          {deletingId === item._id ? 'Removing...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="panel-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Posts</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-category'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.postCount ?? 0}</td>
                    <td>{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
