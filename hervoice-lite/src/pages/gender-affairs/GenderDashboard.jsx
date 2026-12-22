import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText, Clock, UserCheck, Send, CheckCircle, Eye,
  AlertCircle, Search
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import { complaintsAPI } from '../../services/api'
import { formatDate, truncate } from '../../utils/helpers'

export default function GenderDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    complaintsAPI.getAll()
      .then(r => setComplaints(r.data))
      .finally(() => setLoading(false))
  }, [])

  const counts = {
    total: complaints.length,
    newComplaints: complaints.filter(c => c.status === 'SUBMITTED').length,
    underReview: complaints.filter(c => c.status === 'UNDER REVIEW').length,
    assignedPending: complaints.filter(c => c.status === 'ASSIGNED TO INVESTIGATOR' && !c.investigatorAccepted).length,
    accepted: complaints.filter(c => c.status === 'CASE ACCEPTED').length,
    inProgress: complaints.filter(c => c.status === 'INVESTIGATION IN PROGRESS').length,
    reportReady: complaints.filter(c => c.status === 'REPORT SUBMITTED').length,
    approved: complaints.filter(c => c.status === 'RECOMMENDATION APPROVED').length,
  }

  const FILTERS = [
    { key: 'all', label: 'All Cases' },
    { key: 'new', label: `New (${counts.newComplaints})` },
    { key: 'under_review', label: `Under Review (${counts.underReview})` },
    { key: 'pending_acceptance', label: `Pending Acceptance (${counts.assignedPending})` },
    { key: 'active', label: `Active (${counts.accepted + counts.inProgress})` },
    { key: 'report_ready', label: `Reports Ready (${counts.reportReady})` },
    { key: 'approved', label: `Approved (${counts.approved})` },
  ]

  const filtered = complaints.filter(c => {
    if (filter === 'all') return true
    if (filter === 'new') return c.status === 'SUBMITTED'
    if (filter === 'under_review') return c.status === 'UNDER REVIEW'
    if (filter === 'pending_acceptance') return c.status === 'ASSIGNED TO INVESTIGATOR' && !c.investigatorAccepted
    if (filter === 'active') return ['CASE ACCEPTED', 'INVESTIGATION IN PROGRESS'].includes(c.status)
    if (filter === 'report_ready') return c.status === 'REPORT SUBMITTED'
    if (filter === 'approved') return c.status === 'RECOMMENDATION APPROVED'
    return true
  })

  return (
    <DashboardLayout title="Gender Affairs Dashboard">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)' }}>Case Management Overview</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginTop: 4 }}>
          Review, assign and track all complaint cases from submission to presidential approval.
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={<FileText size={20} />} label="Total Cases" value={counts.total} color="#0f2d5e" bg="#eff6ff" />
        <StatCard icon={<Clock size={20} />} label="New" value={counts.newComplaints} color="#3b82f6" bg="#eff6ff" />
        <StatCard icon={<AlertCircle size={20} />} label="Pending Acceptance" value={counts.assignedPending} color="#ea580c" bg="#fff7ed" />
        <StatCard icon={<Search size={20} />} label="Under Investigation" value={counts.inProgress} color="#0369a1" bg="#e0f2fe" />
        <StatCard icon={<Send size={20} />} label="Reports Ready" value={counts.reportReady} color="#059669" bg="#ecfdf5" />
        <StatCard icon={<CheckCircle size={20} />} label="Approved" value={counts.approved} color="#16a34a" bg="#dcfce7" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 500,
              cursor: 'pointer', border: '1.5px solid',
              borderColor: filter === f.key ? 'var(--color-primary)' : 'var(--color-border)',
              background: filter === f.key ? 'var(--color-primary)' : '#fff',
              color: filter === f.key ? '#fff' : 'var(--color-text-secondary)',
              transition: 'all 0.15s',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>
            {FILTERS.find(f => f.key === filter)?.label || 'All Cases'}
          </h3>
          <Link to="/gender-affairs/reports" className="btn btn-outline btn-sm">
            Investigation Reports
          </Link>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
          <EmptyState title="No complaints in this category" message="Cases matching this filter will appear here." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Title</th>
                  <th>Submitted</th>
                  <th>Investigator</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td>
                      <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                        {c.referenceNumber}
                      </code>
                    </td>
                    <td>{truncate(c.title, 44)}</td>
                    <td>{formatDate(c.submittedAt)}</td>
                    <td>
                      {c.assignedInvestigatorId ? (
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>Assigned</div>
                          {!c.investigatorAccepted && (
                            <div style={{ fontSize: 11, color: '#d97706', display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
                              <Clock size={10} /> Pending acceptance
                            </div>
                          )}
                          {c.investigatorAccepted && (
                            <div style={{ fontSize: 11, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
                              <CheckCircle size={10} /> Accepted
                            </div>
                          )}
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Not assigned</span>
                      )}
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <Link
                        to={`/gender-affairs/complaints/${c.id}`}
                        className="btn btn-ghost btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        <Eye size={13} /> Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
