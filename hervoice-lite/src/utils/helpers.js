export function formatDate(isoString, options = {}) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (isNaN(date)) return '—';
  const defaults = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-GB', { ...defaults, ...options });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function timeAgo(isoString) {
  if (!isoString) return '—';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(isoString);
}

export const STATUS_META = {
  'SUBMITTED':                      { label: 'Submitted',              color: '#3b82f6', bg: '#eff6ff' },
  'UNDER REVIEW':                   { label: 'Under Review',           color: '#d97706', bg: '#fffbeb' },
  'ASSIGNED TO INVESTIGATOR':       { label: 'Assigned — Pending Acceptance', color: '#7c3aed', bg: '#f5f3ff' },
  'CASE ACCEPTED':                  { label: 'Case Accepted',          color: '#0891b2', bg: '#ecfeff' },
  'INVESTIGATION IN PROGRESS':      { label: 'Under Investigation',    color: '#0369a1', bg: '#e0f2fe' },
  'REPORT SUBMITTED':               { label: 'Report Submitted',       color: '#059669', bg: '#ecfdf5' },
  'AWAITING PRESIDENTIAL APPROVAL': { label: 'Awaiting Approval',      color: '#ea580c', bg: '#fff7ed' },
  'RECOMMENDATION APPROVED':        { label: 'Approved',               color: '#16a34a', bg: '#dcfce7' },
};

export function getStatusMeta(status) {
  return STATUS_META[status] || { label: status, color: '#64748b', bg: '#f1f5f9' };
}

export const ROLE_LABELS = {
  reporter: 'Reporter',
  gender_affairs: 'Gender Affairs Officer',
  investigator: 'Investigator',
  president: 'President',
};

export const ROLE_DASHBOARD_PATHS = {
  reporter: '/reporter/dashboard',
  gender_affairs: '/gender-affairs/dashboard',
  investigator: '/investigator/dashboard',
  president: '/president/dashboard',
};

export function truncate(str, max = 80) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}
