import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList, Clock, FileCheck, Eye, CheckCircle,
  AlertCircle, Search
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import { complaintsAPI, reportsAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate, formatDateTime, truncate } from '../../utils/helpers'

export default function InvestigatorDashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () =>
    Promise.all([
      complaintsAPI.getByInvestigator(user.id),
      reportsAPI.getByInvestigator(user.id),
    ]).then(([cRes, rRes]) => {
      setComplaints(cRes.data)
      setReports(rRes.data)
    })

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [user.id])

  // ── Buckets ──────────────────────────────────────────────────────────────
  const pendingAcceptance = complaints.filter(
    c => c.status === 'ASSIGNED TO INVESTIGATOR' && !c.investigatorAccepted
  )
  const accepted = complaints.filter(
    c => c.status === 'CASE ACCEPTED' || (c.investigatorAccepted && c.status === 'CASE ACCEPTED')
  )
  const inProgress = complaints.filter(c => c.status === 'INVESTIGATION IN PROGRESS')
  const reportSubmitted = complaints.filter(c =>
    ['REPORT SUBMITTED', 'AWAITING PRESIDENTIAL APPROVAL', 'RECOMMENDATION APPROVED'].includes(c.status)
  )

  const stats = {
    total: complaints.length,
    pendingAcceptance: pendingAcceptance.length,
    active: accepted.length + inProgress.length,
    done: reportSubmitted.length,
  }

  if (loading) return <DashboardLayout title="Investigator Dashboard"><LoadingSpinner /></DashboardLayout>

  return (
    <DashboardLayout title="Investigator Dashboard">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)' }}>
          Welcome, {user.name.split(' ').slice(-1)[0]}
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginTop: 4 }}>
          Manage your assigned complaint investigations below.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon={<ClipboardList size={22} />} label="Total Assigned" value={stats.total} color="#7c3aed" bg="#f5f3ff" />
        <StatCard icon={<AlertCircle size={22} />} label="Pending Acceptance" value={stats.pendingAcceptance} color="#ea580c" bg="#fff7ed" />
        <StatCard icon={<Search size={22} />} label="Under Investigation" value={stats.active} color="#0369a1" bg="#e0f2fe" />
        <StatCard icon={<FileCheck size={22} />} label="Reports Submitted" value={stats.done} color="#16a34a" bg="#dcfce7" />
      </div>

      {/* ── Section: Pending Acceptance ── */}
      <SectionCard
        title="Pending Acceptance"
        subtitle="These cases have been assigned to you. Accept each one to begin your investigation."
        accentColor="#ea580c"
        emptyTitle="No cases pending acceptance"
        emptyMsg="All assigned cases have been accepted."
        complaints={pendingAcceptance}
        actionLabel="Accept Case"
        actionVariant="warning"
      />

      {/* ── Section: Accepted — Ready to Investigate ── */}
      <SectionCard
        title="Accepted — Ready to Investigate"
        subtitle="Cases you have accepted. Open each one to begin recording findings."
        accentColor="#0369a1"
        emptyTitle="No accepted cases awaiting investigation"
        complaints={accepted}
        actionLabel="Begin Investigation"
        actionVariant="primary"
      />

      {/* ── Section: Under Investigation ── */}
      <SectionCard
        title="Under Investigation"
        subtitle="Cases you are actively investigating."
        accentColor="#7c3aed"
        emptyTitle="No cases currently under investigation"
        complaints={inProgress}
        actionLabel="Continue"
        actionVariant="primary"
      />

      {/* ── Section: Submitted Reports ── */}
      <SubmittedSection complaints={reportSubmitted} reports={reports} />
    </DashboardLayout>
  )
}

// ── Helper: complaint table section ──────────────────────────────────────────
function SectionCard({ title, subtitle, accentColor, emptyTitle, emptyMsg, complaints, actionLabel, actionVariant }) {
  const btnClass = actionVariant === 'warning' ? 'btn-secondary' : 'btn-primary'
  return (
    <div className="card" style={{ marginBottom: 24, borderTop: `3px solid ${accentColor}` }}>
      <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>{title}</h3>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 3 }}>{subtitle}</p>}
      </div>
      {complaints.length === 0 ? (
        <EmptyState title={emptyTitle} message={emptyMsg} />
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Title</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map(c => (
                <tr key={c.id}>
                  <td>
                    <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                      {c.referenceNumber}
                    </code>
                  </td>
                  <td>{truncate(c.title, 48)}</td>
                  <td>{formatDate(c.submittedAt)}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <Link
                      to={`/investigator/complaints/${c.id}`}
                      className={`btn ${btnClass} btn-sm`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      <Eye size={13} /> {actionLabel}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Submitted reports section ─────────────────────────────────────────────────
function SubmittedSection({ complaints, reports }) {
  const { formatDateTime: fmt } = { formatDateTime }
  return (
    <div className="card" style={{ marginBottom: 24, borderTop: '3px solid #16a34a' }}>
      <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>Previously Submitted Reports</h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 3 }}>
          Cases where you have submitted your investigation report.
        </p>
      </div>
      {complaints.length === 0 ? (
        <EmptyState title="No reports submitted yet" message="Submitted reports will appear here." />
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Title</th>
                <th>Report Submitted</th>
                <th>Case Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map(c => {
                const report = reports.find(r => r.complaintId === c.id)
                return (
                  <tr key={c.id}>
                    <td>
                      <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                        {c.referenceNumber}
                      </code>
                    </td>
                    <td>{truncate(c.title, 44)}</td>
                    <td>{report ? formatDateTime(report.submittedAt) : '—'}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <Link
                        to={`/investigator/complaints/${c.id}`}
                        className="btn btn-ghost btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        <Eye size={13} /> View
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
