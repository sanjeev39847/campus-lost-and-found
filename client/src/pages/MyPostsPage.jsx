/**
 * "My Posts" page listing items created by the logged-in user and the claims received on each.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Mail,
  MapPin,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { formatDate } from '../api/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import { CategoryBadge, StatusBadge, TypeBadge } from '../components/StatusBadge';

export default function MyPostsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/items/mine')
      .then((res) => {
        if (!cancelled) setItems(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your posts.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggleStatus(item) {
    const nextStatus = item.status === 'Open' ? 'Resolved' : 'Open';
    setBusyId(item._id);
    setError('');
    try {
      const res = await api.put(`/items/${item._id}`, { status: nextStatus });
      setItems((prev) =>
        prev.map((entry) =>
          entry._id === item._id ? { ...entry, status: res.data.status } : entry
        )
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update status.'));
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(itemId) {
    if (!window.confirm('Delete this post permanently?')) return;
    setBusyId(itemId);
    setError('');
    try {
      await api.delete(`/items/${itemId}`);
      setItems((prev) => prev.filter((entry) => entry._id !== itemId));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete post.'));
    } finally {
      setBusyId('');
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading your posts and claims..." />;
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1>My Posts</h1>
          <p className="muted-text">
            Manage your lost &amp; found listings and review claims sent by other students.
          </p>
        </div>
        <Link to="/post" className="btn btn-primary">
          <PlusCircle size={16} />
          New Post
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>You haven&apos;t posted anything yet</h3>
          <p>Report a lost item or something you found on campus to get started.</p>
          <Link to="/post" className="btn btn-primary">
            Post Your First Item
          </Link>
        </div>
      ) : (
        <div className="my-posts-list">
          {items.map((item) => (
            <article key={item._id} className="panel-card my-post-card">
              <div className="my-post-top">
                <div className="my-post-info">
                  <div className="detail-badges">
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                    <CategoryBadge category={item.category} />
                  </div>
                  <Link to={`/items/${item._id}`} className="my-post-title">
                    {item.title}
                  </Link>
                  <p className="my-post-meta">
                    <span>
                      <MapPin size={14} /> {item.location}
                    </span>
                    <span>&bull; {formatDate(item.date)}</span>
                  </p>
                </div>

                <div className="my-post-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      item.status === 'Open' ? 'btn-success' : 'btn-secondary'
                    }`}
                    onClick={() => handleToggleStatus(item)}
                    disabled={busyId === item._id}
                  >
                    {item.status === 'Open' ? (
                      <>
                        <CheckCircle2 size={14} /> Mark Resolved
                      </>
                    ) : (
                      <>
                        <RotateCcw size={14} /> Reopen
                      </>
                    )}
                  </button>
                  <Link to={`/items/${item._id}/edit`} className="btn btn-secondary btn-sm">
                    <Edit3 size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(item._id)}
                    disabled={busyId === item._id}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>

              <div className="my-post-claims">
                <h4>
                  <MessageSquare size={15} />
                  Claims Received ({item.claims?.length || 0})
                </h4>
                {!item.claims || item.claims.length === 0 ? (
                  <p className="muted-text">No claims yet for this item.</p>
                ) : (
                  <div className="claims-grid">
                    {item.claims.map((claim) => (
                      <div key={claim._id} className="claim-item">
                        <div className="claim-item-header">
                          <strong>{claim.claimedBy?.name || 'Student'}</strong>
                          <span>{formatDate(claim.createdAt)}</span>
                        </div>
                        {claim.claimedBy?.email && (
                          <div className="claim-email">
                            <Mail size={12} />
                            {claim.claimedBy.email}
                          </div>
                        )}
                        <p>{claim.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
