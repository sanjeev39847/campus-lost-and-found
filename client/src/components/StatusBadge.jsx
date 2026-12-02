/**
 * Shared badge components for item type (Lost/Found), status (Open/Resolved), and category.
 */
import { CheckCircle2, Clock, HelpCircle, PackageCheck } from 'lucide-react';

export function TypeBadge({ type }) {
  const isLost = type === 'Lost';
  return (
    <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
      {isLost ? <HelpCircle size={13} /> : <PackageCheck size={13} />}
      {type}
    </span>
  );
}

export function StatusBadge({ status }) {
  const isResolved = status === 'Resolved';
  return (
    <span className={`badge ${isResolved ? 'badge-resolved' : 'badge-open'}`}>
      {isResolved ? <CheckCircle2 size={13} /> : <Clock size={13} />}
      {status}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return <span className="badge badge-category">{category}</span>;
}
