/**
 * Home page featuring the campus noticeboard hero, search bar, type/category/status filters, and item grid.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, RotateCcw, Search, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { CATEGORIES, STATUSES, TYPES } from '../api/constants';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (typeFilter) params.type = typeFilter;
    if (categoryFilter) params.category = categoryFilter;
    if (statusFilter) params.status = statusFilter;

    api
      .get('/items', { params })
      .then((res) => {
        if (!cancelled) setItems(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load campus items.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, typeFilter, categoryFilter, statusFilter]);

  function resetFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setTypeFilter('');
    setCategoryFilter('');
    setStatusFilter('');
  }

  const hasActiveFilters = Boolean(searchInput || typeFilter || categoryFilter || statusFilter);
  const openCount = items.filter((item) => item.status === 'Open').length;

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <Sparkles size={14} />
            University Noticeboard
          </span>
          <h1>Reuniting students with what matters on campus.</h1>
          <p>
            Lost a charger in the library or found a student ID near the quad? Post it in seconds
            and connect directly with fellow students.
          </p>
        </div>
        <div className="hero-actions">
          <Link to={user ? '/post' : '/register'} className="btn btn-primary btn-lg">
            <PlusCircle size={18} />
            {user ? 'Report Lost or Found Item' : 'Join & Post an Item'}
          </Link>
          <div className="hero-quick-stats">
            <div>
              <strong>{items.length}</strong>
              <span>Showing</span>
            </div>
            <div>
              <strong>{openCount}</strong>
              <span>Still Open</span>
            </div>
          </div>
        </div>
      </section>

      <section className="filter-panel">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by item name, location, or description (e.g., MacBook, Library)..."
            aria-label="Search items"
          />
          {searchInput && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="pill-group" role="group" aria-label="Filter by item type">
            <button
              type="button"
              className={`pill ${typeFilter === '' ? 'active' : ''}`}
              onClick={() => setTypeFilter('')}
            >
              All Types
            </button>
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={`pill ${typeFilter === t ? 'active' : ''}`}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="select-group">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                <RotateCcw size={14} />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Fetching campus noticeboard..." />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <h3>No matching items found</h3>
          <p>
            {hasActiveFilters
              ? 'Try clearing your search terms or adjusting the type, category, and status filters.'
              : 'No items have been posted yet. Be the first to report a lost or found item!'}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear all filters
            </button>
          ) : (
            <Link to="/post" className="btn btn-primary">
              Post an Item
            </Link>
          )}
        </div>
      ) : (
        <section className="items-grid">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </section>
      )}
    </div>
  );
}
