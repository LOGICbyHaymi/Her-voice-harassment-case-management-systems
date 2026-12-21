import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Send, Eye, CheckCircle } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'
import { complaintsAPI, reportsAPI, logsAPI, usersAPI, genId } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDateTime, truncate } from '../../utils/helpers'

export default function InvestigationReports() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [investigators, setInvestigators] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [forwarding, setForwarding] = useState(null)

  const load = async () => {
    const [cRes, rRes, invRes] = await Promise.all([
      complaintsAPI.getAll(),
      reportsAPI.getAll(),
      usersAPI.getByRole('investigator'),
    ])
    const withReport = cRes.data
      .filter(c => [
        'REPORT SUBMITTED', 'AWAITING PRESIDENTIAL APPROVAL', 'RECOMMENDATION APPROVED',
      ].includes(c.status))
      .map(c => ({
        complaint: c,
        report: rRes.data.find(r => r.complaintId === c.id) || null,
      }))
    setItems(withReport)
    setInvestigators(invRes.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const getInvestigatorName = (id) => investigators.find(i => i.id === id)?.name || id

  const forward = async (complaintId) => {
    setForwarding(complaintId)
    try {
      await complaintsAPI.update(complaintId, {
        status: 'AWAITING PRESIDENTIAL APPROVAL',
        forwardedToPresident: true,
      })
      await logsAPI.create({
        id: genId('l'), complaintId,
        action: 'Report forwarded to President',
        performedBy: user.id, performedAt: new Date().toISOString(),
      })
      await load()
      setToast({ type: 'success', message: 'Report forwarded to the President.' })
    } catch {
      setToast({ type: 'error', message: 'Failed to forward report.' })
    } finally {
      setForwarding(null)
    }
  }

  return (
    <DashboardLayout title="Investigation Reports">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text-primary)' }}>Investigation Reports</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
          Review submitted investigation reports and forward them to the President for approval.
        </p>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : items.length === 0 ? (
          <EmptyState
            title="No investigation reports yet"
            message="Reports will appear here once an investigator submits their findings."
          />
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ complaint: c, report }) => (
                  <tr key={c.id}>
                    <td>
                      <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '2px 6px', borderRadius: 4 }}>
                        {c.referenceNumber}
                      </code>
                    </td>
                    <td>{truncate(c.title, 40)}</td>
                    <td style={{ fontSize: 12 }}>
                      {report ? getInvestigatorName(report.investigatorId) : '—'}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {report ? formatDateTime(report.submittedAt) : '—'}
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link
                          to={`/gender-affairs/complaints/${c.id}`}
                          className="btn btn-ghost btn-sm"
                          style={{ display: 'inline-flex', gap: 4 }}
                        >
                          <Eye size={13} /> View
                        </Link>
                        {c.status === 'REPORT SUBMITTED' && (
                          <button
                            className="btn btn-success btn-sm"
                            disabled={forwarding === c.id}
                            onClick={() => forward(c.id)}
                            style={{ display: 'inline-flex', gap: 4 }}
                          >
                            <Send size={13} />
                            {forwarding === c.id ? 'Forwarding…' : 'Forward to President'}
                          </button>
                        )}
                        {c.status === 'AWAITING PRESIDENTIAL APPROVAL' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#ea580c', fontWeight: 500 }}>
                            Awaiting approval
                          </span>
                        )}
                        {c.status === 'RECOMMENDATION APPROVED' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#16a34a', fontWeight: 600 }}>
                            <CheckCircle size={13} /> Approved
                          </span>
                        )}
                      </div>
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
