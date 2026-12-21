import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, UserCheck, Send, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'
import Modal from '../../components/Modal'
import Toast from '../../components/Toast'
import { complaintsAPI, logsAPI, reportsAPI, usersAPI, genId } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate, formatDateTime } from '../../utils/helpers'

export default function ComplaintReview() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [complaint, setComplaint] = useState(null)
  const [logs, setLogs] = useState([])
  const [report, setReport] = useState(null)
  const [investigator, setInvestigator] = useState(null)
  const [investigators, setInvestigators] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [assignModal, setAssignModal] = useState(false)
  const [selectedInv, setSelectedInv] = useState('')

  const refresh = async () => {
    const [cRes, lRes, rRes] = await Promise.all([
      complaintsAPI.getById(id),
      logsAPI.getByComplaint(id),
      reportsAPI.getByComplaint(id),
    ])
    const c = cRes.data
    setComplaint(c)
    setLogs(lRes.data.sort((a, b) => new Date(a.performedAt) - new Date(b.performedAt)))
    const r = rRes.data[0] || null
    setReport(r)
    if (c.assignedInvestigatorId) {
      const invRes = await usersAPI.getById(c.assignedInvestigatorId)
      setInvestigator(invRes.data)
    } else {
      setInvestigator(null)
    }
  }

  useEffect(() => {
    Promise.all([refresh(), usersAPI.getByRole('investigator')])
      .then(([, invRes]) => setInvestigators(invRes.data))
      .finally(() => setLoading(false))
  }, [id])

  const doAction = async (fn, successMsg) => {
    setActionLoading(true)
    try {
      await fn()
      await refresh()
      setToast({ type: 'success', message: successMsg })
    } catch {
      setToast({ type: 'error', message: 'Action failed. Please try again.' })
    } finally {
      setActionLoading(false)
    }
  }

  const setUnderReview = () =>
    doAction(async () => {
      await complaintsAPI.update(id, { status: 'UNDER REVIEW' })
      await logsAPI.create({ id: genId('l'), complaintId: id, action: 'Status changed to UNDER REVIEW', performedBy: user.id, performedAt: new Date().toISOString() })
    }, 'Complaint marked as Under Review.')

  const assignInvestigator = async () => {
    if (!selectedInv) return
    setAssignModal(false)
    const inv = investigators.find(i => i.id === selectedInv)
    await doAction(async () => {
      await complaintsAPI.update(id, {
        status: 'ASSIGNED TO INVESTIGATOR',
        assignedInvestigatorId: selectedInv,
        investigatorAccepted: false,
        acceptedAt: null,
      })
      await logsAPI.create({
        id: genId('l'), complaintId: id,
        action: `Assigned to investigator ${inv?.name}`,
        performedBy: user.id, performedAt: new Date().toISOString(),
      })
    }, `Case assigned to ${inv?.name}. Awaiting acceptance.`)
  }

  const forwardToPresident = () =>
    doAction(async () => {
      await complaintsAPI.update(id, { status: 'AWAITING PRESIDENTIAL APPROVAL', forwardedToPresident: true })
      await logsAPI.create({ id: genId('l'), complaintId: id, action: 'Report forwarded to President', performedBy: user.id, performedAt: new Date().toISOString() })
    }, 'Report forwarded to the President.')

  if (loading) return <DashboardLayout title="Complaint Review"><LoadingSpinner /></DashboardLayout>
  if (!complaint) return null

  const canReview = complaint.status === 'SUBMITTED'
  const canAssign = ['UNDER REVIEW', 'SUBMITTED'].includes(complaint.status)
  const canReassign = complaint.status === 'ASSIGNED TO INVESTIGATOR' && !complaint.investigatorAccepted
  const canForward = complaint.status === 'REPORT SUBMITTED'
  const isAssignedPendingAcceptance = complaint.status === 'ASSIGNED TO INVESTIGATOR' && !complaint.investigatorAccepted
  const isAccepted = complaint.status === 'CASE ACCEPTED'
  const isInProgress = complaint.status === 'INVESTIGATION IN PROGRESS'

  return (
    <DashboardLayout title="Complaint Review">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        {/* ── Complaint Header ── */}
        <div className="card card-padded" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '3px 8px', borderRadius: 4, color: 'var(--color-text-muted)', display: 'block', marginBottom: 8 }}>
                {complaint.referenceNumber}
              </code>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>{complaint.title}</h2>
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 6 }}>
                Submitted: {formatDateTime(complaint.submittedAt)}
                {complaint.incidentDate && ` · Incident: ${formatDate(complaint.incidentDate)}`}
              </div>
            </div>
            <StatusBadge status={complaint.status} />
          </div>

          <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Description</div>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{complaint.description}</p>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {canReview && (
              <button className="btn btn-secondary" onClick={setUnderReview} disabled={actionLoading}>
                Set Under Review
              </button>
            )}
            {(canAssign || canReassign) && (
              <button className="btn btn-primary" onClick={() => setAssignModal(true)} disabled={actionLoading}>
                <UserCheck size={15} /> {complaint.assignedInvestigatorId ? 'Reassign Investigator' : 'Assign Investigator'}
              </button>
            )}
            {canForward && (
              <button className="btn btn-success" onClick={forwardToPresident} disabled={actionLoading}>
                <Send size={15} /> Forward to President
              </button>
            )}
            {!canReview && !canAssign && !canReassign && !canForward && (
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} /> No actions available for the current status.
              </div>
            )}
          </div>
        </div>

        {/* ── Investigator Assignment Status ── */}
        {complaint.assignedInvestigatorId && (
          <div className="card card-padded" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 16 }}>
              Investigator Assignment
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Assigned Investigator</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  {investigator?.name || complaint.assignedInvestigatorId}
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{investigator?.email}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Acceptance Status</div>
                {isAssignedPendingAcceptance ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#d97706', fontWeight: 600 }}>
                    <Clock size={14} /> Awaiting investigator acceptance
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#16a34a', fontWeight: 600 }}>
                    <CheckCircle size={14} /> Accepted {complaint.acceptedAt ? `on ${formatDateTime(complaint.acceptedAt)}` : ''}
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Investigation Progress</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  {isAssignedPendingAcceptance && 'Waiting for investigator to accept case'}
                  {isAccepted && 'Investigator has accepted — investigation not yet started'}
                  {isInProgress && 'Investigation actively in progress'}
                  {complaint.status === 'REPORT SUBMITTED' && 'Investigation complete — report ready for review'}
                  {complaint.status === 'AWAITING PRESIDENTIAL APPROVAL' && 'Forwarded to President'}
                  {complaint.status === 'RECOMMENDATION APPROVED' && 'Recommendation approved by President'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Investigation Report (if submitted) ── */}
        {report && (
          <div className="card card-padded" style={{ marginBottom: 20, borderLeft: '4px solid var(--color-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>Investigation Report</h3>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                Submitted: {formatDateTime(report.submittedAt)}
              </div>
            </div>
            {report.summary && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Summary</div>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{report.summary}</p>
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Findings</div>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{report.findings}</p>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Recommendation</div>
              <div style={{ background: 'rgba(13,148,136,0.06)', border: '1px solid rgba(13,148,136,0.2)', borderRadius: 8, padding: 14 }}>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{report.recommendation}</p>
              </div>
            </div>
            {/* Forward button inline with report */}
            {canForward && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
                <button className="btn btn-success" onClick={forwardToPresident} disabled={actionLoading} style={{ gap: 8 }}>
                  <Send size={15} /> Forward to President for Approval
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Presidential Approval Outcome ── */}
        {complaint.status === 'RECOMMENDATION APPROVED' && (
          <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: 10, padding: '16px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <CheckCircle size={22} color="#16a34a" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#15803d' }}>Recommendation Approved by President</div>
              <div style={{ fontSize: 12, color: '#16a34a', marginTop: 2 }}>Approved on {formatDateTime(complaint.approvedAt)}</div>
            </div>
          </div>
        )}

        {/* ── Case Timeline ── */}
        {logs.length > 0 && (
          <div className="card card-padded">
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 16 }}>Case Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {logs.map((log, i) => (
                <div key={log.id} style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: i < logs.length - 1 ? 20 : 0 }}>
                  {i < logs.length - 1 && <div style={{ position: 'absolute', left: 7, top: 20, bottom: 0, width: 2, background: 'var(--color-border)' }} />}
                  <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--color-secondary)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)' }}>{log.action}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>{formatDateTime(log.performedAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Assign Modal ── */}
      {assignModal && (
        <Modal title="Assign Investigator" onClose={() => setAssignModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              Select an investigator to assign to this case. The investigator will need to explicitly accept the case before beginning their investigation.
            </p>
            <div className="form-group">
              <label className="form-label">Investigator</label>
              <select className="form-select" value={selectedInv} onChange={e => setSelectedInv(e.target.value)}>
                <option value="">— Select investigator —</option>
                {investigators.map(inv => (
                  <option key={inv.id} value={inv.id}>{inv.name} ({inv.email})</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setAssignModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={assignInvestigator} disabled={!selectedInv}>
                <UserCheck size={15} /> Assign
              </button>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  )
}
