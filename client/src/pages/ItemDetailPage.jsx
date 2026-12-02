/**
 * Item details page displaying full item metadata, owner controls (resolve/edit/delete),
 * and the Claim / Contact workflow for students and posters.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Mail,
  MapPin,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { formatDate } from '../api/constants';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { CategoryBadge, StatusBadge, TypeBadge } from '../components/StatusBadge';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimMessage, setClaimMessage] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const userId = user?._id || user?.id;
  const isOwner = Boolean(userId && item?.postedBy?._id === userId);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    api
      .get(`/items/${id}`)
      .then((res) => {
        if (!cancelled) setItem(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not find this item.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !item) return;

    let cancelled = false;
    api
      .get(`/items/${id}/claims`)
      .then((res) => {
        if (!cancelled) setClaims(res.data);
      })
      .catch(() => {
        // Claims panel degrades gracefully if not accessible.
      });

    return () => {
      cancelled = true;
    };
  }, [id, item, user]);

  async function handleToggleStatus() {
    if (!item) return;
    setActionError('');
    setActionSuccess('');
    setUpdatingStatus(true);

    const nextStatus = item.status === 'Open' ? 'Resolved' : 'Open';
    try {
      const res = await api.put(`/items/${item._id}`, { status: nextStatus });
      setItem(res.data);
      setActionSuccess(
        nextStatus === 'Resolved'
          ? 'Item marked as Resolved!'
          : 'Item reopened for campus claims.'
      );
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not update item status.'));
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (!item) return;
    const confirmed = window.confirm('Delete this post permanently? This cannot be undone.');
    if (!confirmed) return;

    setActionError('');
    try {
      await api.delete(`/items/${item._id}`);
      navigate(isOwner ? '/my-posts' : '/');
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete this post.'));
    }
  }

  async function handleSubmitClaim(e) {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    if (!claimMessage.trim()) {
      setActionError('Please enter a short message so the poster knows how to verify or reach you.');
      return;
    }

    setSubmittingClaim(true);
    try {
      const res = await api.post(`/items/${item._id}/claims`, { message: claimMessage.trim() });
      setClaims((prev) => [res.data, ...prev]);
      setClaimMessage('');
      setShowClaimForm(false);
      setActionSuccess('Your claim message was sent to the poster!');
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to submit claim.'));
    } finally {
      setSubmittingClaim(false);
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading item details..." />;
  }

  if (error || !item) {
    return (
      <div className="empty-state">
        <h3>Item unavailable</h3>
        <p>{error || 'This post may have been removed.'}</p>
        <Link to="/" className="btn btn-primary">
          Back to Browse
        </Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        Back to noticeboard
      </Link>

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}

      <div className="detail-grid">
        <div className="detail-main panel-card">
          {item.imageUrl && (
            <div className="detail-image">
              <img src={item.imageUrl} alt={item.title} />
            </div>
          )}

          <div className="detail-badges">
            <TypeBadge type={item.type} />
            <StatusBadge status={item.status} />
            <CategoryBadge category={item.category} />
          </div>

          <h1 className="detail-title">{item.title}</h1>

          <div className="detail-meta-bar">
            <span>
              <MapPin size={16} />
              <strong>Location:</strong> {item.location}
            </span>
            <span>
              <Calendar size={16} />
              <strong>Date:</strong> {formatDate(item.date)}
            </span>
            <span>
              <User size={16} />
              <strong>Posted by:</strong> {item.postedBy?.name || 'Campus Member'}
            </span>
          </div>

          <div className="detail-description">
            <h2>Description</h2>
            <p>{item.description}</p>
          </div>

          {(isOwner || isAdmin) && (
            <div className="owner-toolbar">
              {isOwner && (
                <>
                  <button
                    type="button"
                    className={`btn ${item.status === 'Open' ? 'btn-success' : 'btn-secondary'}`}
                    onClick={handleToggleStatus}
                    disabled={updatingStatus}
                  >
                    {item.status === 'Open' ? (
                      <>
                        <CheckCircle2 size={16} />
                        {updatingStatus ? 'Updating...' : 'Mark as Resolved'}
                      </>
                    ) : (
                      <>
                        <RotateCcw size={16} />
                        {updatingStatus ? 'Updating...' : 'Reopen Post'}
                      </>
                    )}
                  </button>
                  <Link to={`/items/${item._id}/edit`} className="btn btn-secondary">
                    <Edit3 size={16} />
                    Edit Post
                  </Link>
                </>
              )}
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                <Trash2 size={16} />
                {isAdmin && !isOwner ? 'Delete Post (Admin)' : 'Delete Post'}
              </button>
            </div>
          )}
        </div>

        <aside className="detail-sidebar">
          {!isOwner && (
            <div className="panel-card claim-box">
              <h2>{item.type === 'Lost' ? 'Found this item?' : 'Is this yours?'}</h2>
              {item.status === 'Resolved' ? (
                <p className="muted-text">
                  This post has been marked as <strong>Resolved</strong> and is no longer accepting
                  new claims.
                </p>
              ) : !user ? (
                <>
                  <p className="muted-text">
                    Sign in with your campus account to send a message directly to{' '}
                    <strong>{item.postedBy?.name || 'the poster'}</strong>.
                  </p>
                  <Link to="/login" className="btn btn-primary btn-block">
                    Log in to Claim / Contact
                  </Link>
                </>
              ) : (
                <>
                  <p className="muted-text">
                    Send a short message with identifying details or pickup instructions to{' '}
                    <strong>{item.postedBy?.name}</strong>.
                  </p>
                  {!showClaimForm ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      onClick={() => setShowClaimForm(true)}
                    >
                      <MessageSquarePlus size={16} />
                      Claim / Contact
                    </button>
                  ) : (
                    <form onSubmit={handleSubmitClaim} className="form-stack">
                      <div className="field">
                        <label htmlFor="claim-msg">Your Message</label>
                        <textarea
                          id="claim-msg"
                          rows={4}
                          value={claimMessage}
                          onChange={(e) => setClaimMessage(e.target.value)}
                          placeholder="Mention a unique detail (sticker, initials, case color) and how to meet on campus..."
                          maxLength={600}
                          required
                        />
                      </div>
                      <div className="form-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setShowClaimForm(false)}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-primary btn-sm"
                          disabled={submittingClaim}
                        >
                          <Send size={14} />
                          {submittingClaim ? 'Sending...' : 'Send Claim'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          )}

          {user && (isOwner || isAdmin || claims.length > 0) && (
            <div className="panel-card claims-list-box">
              <h3>
                {isOwner || isAdmin
                  ? `Claims & Messages (${claims.length})`
                  : `Your Submitted Claims (${claims.length})`}
              </h3>
              {claims.length === 0 ? (
                <p className="muted-text">No claims or messages received yet.</p>
              ) : (
                <ul className="claims-list">
                  {claims.map((claim) => (
                    <li key={claim._id} className="claim-item">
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
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
