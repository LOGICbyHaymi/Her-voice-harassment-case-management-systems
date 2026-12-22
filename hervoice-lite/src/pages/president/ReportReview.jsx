import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, FileText, Calendar } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast from '../../components/Toast'
import { complaintsAPI, reportsAPI, logsAPI, usersAPI, genId } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate, formatDateTime } from '../../utils/helpers'

export default function ReportReview() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [report, setReport] = useState(null)
  const [investigator, setInvestigator] = useState(null)
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    Promise.all([complaintsAPI.getById(id), reportsAPI.getByComplaint(id)])
      .then(async ([cRes, rRes]) => {
        const c = cRes.data
        const r = rRes.data[0] || null
        setComplaint(c)
        setReport(r)
        if (r?.investigatorId) {
          const invRes = await usersAPI.getById(r.investigatorId)
          setInvestigator(invRes.data)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleApprove = async () => {
    setShowConfirm(false)
    setApproving(true)
    try {
      await complaintsAPI.update(id, { status: 'RECOMMENDATION APPROVED', approvedAt: new Date().toISOString() })
      await logsAPI.create({ id: genId('l'), complaintId: id, action: 'Recommendation approved by President', performedBy: user.id, performedAt: new Date().toISOString() })
      const updated = await complaintsAPI.getById(id)
      setComplaint(updated.data)
      setToast({ type: 'success', message: 'Recommendation approved successfully.' })
    } catch {
      setToast({ type: 'error', message: 'Approval failed. Please try again.' })
    } finally {
      setApproving(false)
    }
  }

  if (loading) return <DashboardLayout title="Report Review"><LoadingSpinner /></DashboardLayout>
  if (!complaint) return null

  const isApproved = complaint.status === 'RECOMMENDATION APPROVED'

  return (
    <DashboardLayout title="Report Review">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {showConfirm && (
        <ConfirmDialog
          title="Approve Recommendation?"
          message={`Are you sure you want to approve the recommendation for case ${complaint.referenceNumber}? This action cannot be undone.`}
          confirmLabel="Approve"
          onConfirm={handleApprove}
          onCancel={() => setShowConfirm(false)}
        />
      )}

      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        {/* Complaint header */}
        <div className="card card-padded" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <code style={{ fontSize: 11, background: 'var(--color-bg)', padding: '3px 8px', borderRadius: 4, color: 'var(--color-text-muted)', display: 'block', marginBottom: 8 }}>
                {complaint.referenceNumber}
              </code>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>{complaint.title}</h2>
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <Calendar size={13} /> Incident: {formatDate(complaint.incidentDate)}
                  &nbsp;·&nbsp; Submitted: {formatDateTime(complaint.submittedAt)}
                  {isApproved && <>&nbsp;·&nbsp; <CheckCircle size={13} color="#16a34a" /> Approved: {formatDateTime(complaint.approvedAt)}</>}
                </span>
              </div>
            </div>
            <StatusBadge status={complaint.status} />
          </div>
          <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Original Complaint</div>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{complaint.description}</p>
          </div>
        </div>

        {/* Investigation report */}
        {report ? (
          <div className="card card-padded" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={20} color="#16a34a" />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)' }}>Investigation Report</h3>
                {investigator && <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>By {investigator.name} · {formatDateTime(report.submittedAt)}</p>}
              </div>
            </div>

            {report.summary && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Investigation Summary</div>
                <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: 16 }}>
                  <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>{report.summary}</p>
                </div>
              </div>
            )}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Findings</div>
              <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: 16 }}>
                <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>{report.findings}</p>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Recommendation</div>
              <div style={{ background: 'rgba(13,148,136,0.06)', border: '1px solid rgba(13,148,136,0.2)', borderRadius: 8, padding: 16 }}>
                <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>{report.recommendation}</p>
              </div>
            </div>

            {!isApproved ? (
              <div style={{ paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
                <button className="btn btn-success" onClick={() => setShowConfirm(true)} disabled={approving} style={{ gap: 8 }}>
                  <CheckCircle size={17} />
                  {approving ? 'Approving…' : 'Approve Recommendation'}
                </button>
              </div>
            ) : (
              <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: 8, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, color: '#15803d' }}>
                <CheckCircle size={18} /> Recommendation approved on {formatDateTime(complaint.approvedAt)}
              </div>
            )}
          </div>
        ) : (
          <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No investigation report found for this complaint.
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
