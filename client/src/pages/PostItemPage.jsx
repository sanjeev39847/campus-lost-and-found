/**
 * Form page used both to report a new Lost/Found item and to edit an existing post.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { CATEGORIES, formatInputDate, TYPES } from '../api/constants';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PostItemPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('Lost');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(formatInputDate());
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [loadingItem, setLoadingItem] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    let cancelled = false;
    setLoadingItem(true);

    api
      .get(`/items/${id}`)
      .then((res) => {
        if (cancelled) return;
        const item = res.data;
        if (item.postedBy?._id !== user?._id && item.postedBy?._id !== user?.id) {
          navigate(`/items/${id}`, { replace: true });
          return;
        }
        setTitle(item.title);
        setType(item.type);
        setCategory(item.category);
        setLocation(item.location);
        setDate(formatInputDate(item.date));
        setDescription(item.description);
        if (item.imageUrl) {
          setPreviewUrl(item.imageUrl);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load item for editing.'));
      })
      .finally(() => {
        if (!cancelled) setLoadingItem(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing, navigate, user]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setImageFile(file);
    setRemoveExistingImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleClearImage() {
    setImageFile(null);
    setPreviewUrl('');
    setRemoveExistingImage(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title.trim() || !location.trim() || !description.trim() || !date) {
      setError('Please complete all required fields.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('type', type);
    formData.append('category', category);
    formData.append('location', location.trim());
    formData.append('date', date);
    formData.append('description', description.trim());

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (isEditing && removeExistingImage) {
      formData.append('removeImage', 'true');
    }

    setSubmitting(true);
    try {
      const res = isEditing
        ? await api.put(`/items/${id}`, formData)
        : await api.post('/items', formData);
      navigate(`/items/${res.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save your post.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingItem) {
    return <LoadingSpinner label="Loading post details..." />;
  }

  return (
    <div className="form-page">
      <Link to={isEditing ? `/items/${id}` : '/'} className="back-link">
        <ArrowLeft size={16} />
        {isEditing ? 'Back to item' : 'Back to noticeboard'}
      </Link>

      <div className="panel-card">
        <div className="panel-header">
          <h1>{isEditing ? 'Edit Post' : 'Post a Lost or Found Item'}</h1>
          <p>
            {isEditing
              ? 'Update item details or replace the photo.'
              : 'Share clear details so the right person can recognize and claim the item.'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          <div className="field">
            <label>Post Type *</label>
            <div className="type-toggle">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`type-option ${type === t ? `selected-${t.toLowerCase()}` : ''}`}
                  onClick={() => setType(t)}
                >
                  {t === 'Lost' ? 'I Lost Something' : 'I Found Something'}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="item-title">Item Title *</label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Silver MacBook Air Charger or Blue Hydro Flask"
              maxLength={120}
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="item-category">Category *</label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="item-date">Date {type === 'Lost' ? 'Lost' : 'Found'} *</label>
              <input
                id="item-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="item-location">Campus Location *</label>
            <input
              id="item-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Central Library 2nd Floor, Student Union Cafe"
              maxLength={160}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="item-description">Description *</label>
            <textarea
              id="item-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe identifying marks, stickers, color, case, or where to pick it up..."
              maxLength={1500}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="item-image">Photo (optional, max 5 MB)</label>
            <div className="upload-area">
              {previewUrl ? (
                <div className="upload-preview">
                  <img src={previewUrl} alt="Selected preview" />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleClearImage}
                  >
                    <Trash2 size={14} />
                    Remove photo
                  </button>
                </div>
              ) : (
                <label htmlFor="item-image" className="upload-dropzone">
                  <ImagePlus size={24} />
                  <span>Click to upload JPG, PNG, WEBP, or GIF</span>
                </label>
              )}
              <input
                id="item-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>
          </div>

          <div className="form-actions">
            <Link to={isEditing ? `/items/${id}` : '/'} className="btn btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Save size={16} />
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
