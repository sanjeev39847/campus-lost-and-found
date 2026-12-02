/**
 * Card preview for an individual lost or found item on the browse grid.
 */
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, CreditCard, Laptop, MapPin, Package, Shirt } from 'lucide-react';
import { formatDate } from '../api/constants';
import { CategoryBadge, StatusBadge, TypeBadge } from './StatusBadge';

const CATEGORY_ICONS = {
  Electronics: Laptop,
  'ID/Cards': CreditCard,
  Books: BookOpen,
  Clothing: Shirt,
  Other: Package,
};

export default function ItemCard({ item }) {
  const FallbackIcon = CATEGORY_ICONS[item.category] || Package;
  const posterName = item.postedBy?.name || 'Campus Member';

  return (
    <Link to={`/items/${item._id}`} className="item-card">
      <div className={`item-card-media ${item.type === 'Lost' ? 'media-lost' : 'media-found'}`}>
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.title} loading="lazy" />
        ) : (
          <div className="media-placeholder">
            <FallbackIcon size={36} strokeWidth={1.6} />
            <span>{item.category}</span>
          </div>
        )}
        <div className="media-badges">
          <TypeBadge type={item.type} />
          <StatusBadge status={item.status} />
        </div>
      </div>

      <div className="item-card-body">
        <div className="item-card-category">
          <CategoryBadge category={item.category} />
        </div>
        <h3 className="item-card-title">{item.title}</h3>
        <p className="item-card-desc">{item.description}</p>

        <div className="item-card-meta">
          <span>
            <MapPin size={14} />
            {item.location}
          </span>
          <span>
            <Calendar size={14} />
            {formatDate(item.date)}
          </span>
        </div>

        <div className="item-card-footer">
          <span className="poster-name">Posted by {posterName}</span>
          <span className="view-link">View details &rarr;</span>
        </div>
      </div>
    </Link>
  );
}
