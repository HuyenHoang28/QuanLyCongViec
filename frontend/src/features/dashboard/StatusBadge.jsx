import {
  OUTCOME_BADGE_CLASS,
  PRIORITY_BADGE_CLASS,
  PRIORITY_LABELS,
  STATUS_BADGE_CLASS,
  STATUS_LABELS,
} from './labels.js';

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASS[status] || 'bg-muted/15 text-muted'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE_CLASS[priority] || 'bg-muted/15 text-muted'}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

export function OutcomeBadge({ outcome, label }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${OUTCOME_BADGE_CLASS[outcome] || 'bg-muted/15 text-muted'}`}>
      {label || outcome}
    </span>
  );
}
