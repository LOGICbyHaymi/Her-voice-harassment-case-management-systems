import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, CheckCircle, Eye, FileText, User } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import { complaintsAPI, reportsAPI, usersAPI } from '../../services/api'
import { formatDateTime, truncate } from '../../utils/helpers'

export default function PresidentDashboard() {
  const [forwarded, setForwarded] = useState([])
  const [reportMap, setReportMap] = useState({})
  const [investigatorMap, setInvestigatorMap] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      complaintsAPI.getForwardedToPresident(),
      reportsAPI.getAll(),
      usersAPI.getByRole('investigator'),
    ]).then(([cRes, rRes, invRes]) => {
      setForwarded(cRes.data)
      const rm = {}
      rRes.data.forEach(r => { rm[r.complaintId] = r })
      setReportMap(rm)
      const im = {}
      invRes.data.forEach(i => { im[i.id] = i })
      setInvestigatorMap(im)
    }).finally(() => setLoading(false))
  }, [])

  const pending = forwarded.filter(c => c.status === 'AWAITING PRESIDENTIAL APPROVAL')
  const approved = forwarded.filter(c => c.status === 'RECOMMENDATION APPROVED')

  return (
    <DashboardLayout title="President Dashboard">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)' }}>Presidential Review</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginTop: 4 }}>
          Review investigation reports forwarded by Gender Affairs and approve recommendations.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon={<Clock size={22} />} label="Awaiting Approval" value={pending.length} color="#ea580c" bg="#fff7ed" />
        <StatCard icon={<CheckCircle size={22} />} label="Approved" value={approved.length} color="#16a34a" bg="#dcfce7" />
        <StatCard icon={<FileText size={22} />} label="Total Reports" value={forwarded.length} color="#0f2d5e" bg="#eff6ff" />
      </div>

      {/* ── Pending Approval ── */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>
            Awaiting Your Approval
            {pending.length > 0 && (
              <span style={{ marginLeft: 8, background: '#ea580c', color: '#fff', fontSize: 11, fontWeight: 700, borderRadius: 999, padding: '1px 8px' }}>
                {pending.length}
              </span>
            )}
          </h3>
        </div>
        {loading ? <LoadingSpinner /> : pending.length === 0 ? (
          <EmptyState title="No reports awaiting approval" message="Reports forwarded by Gender Affairs will appear here." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Complaint Title</th>
                  <th>Investigator</th>
                  <th>Report Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pending.map(c => {
                  const report = reportMap[c.id]
                  const inv = report ? investigatorMap[report.investigatorId] : null
                  return (
                    <tr key={c.id}>
                      <td>
                        <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                          {c.referenceNumber}
                        </code>
                      </td>
                      <td>{truncate(c.title, 44)}</td>
                      <td>
                        {inv ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                            <User size={12} color="var(--color-text-muted)" /> {inv.name}
                          </div>
                        ) : '—'}
                      </td>
                      <td style={{ fontSize: 12 }}>
                        {report ? formatDateTime(report.submittedAt) : '—'}
                      </td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <Link
                          to={`/president/reports/${c.id}`}
                          className="btn btn-primary btn-sm"
                          style={{ display: 'inline-flex', gap: 4 }}
                        >
                          <Eye size={13} /> Review &amp; Approve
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

      {/* ── Approval History ── */}
      <div className="card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>Approval History</h3>
        </div>
        {loading ? null : approved.length === 0 ? (
          <EmptyState title="No approvals yet" message="Cases you have approved will appear here." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Complaint Title</th>
                  <th>Investigator</th>
                  <th>Approved At</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {approved.map(c => {
                  const report = reportMap[c.id]
                  const inv = report ? investigatorMap[report.investigatorId] : null
                  return (
                    <tr key={c.id}>
                      <td>
                        <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                          {c.referenceNumber}
                        </code>
                      </td>
                      <td>{truncate(c.title, 44)}</td>
                      <td style={{ fontSize: 12 }}>{inv?.name || '—'}</td>
                      <td style={{ fontSize: 12 }}>{formatDateTime(c.approvedAt)}</td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <Link
                          to={`/president/reports/${c.id}`}
                          className="btn btn-ghost btn-sm"
                          style={{ display: 'inline-flex', gap: 4 }}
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
    </DashboardLayout>
  )
}
