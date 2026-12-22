import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, FileText, AlertCircle, CheckCircle,
  PlayCircle, ClipboardList, User, Calendar, Hash
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast from '../../components/Toast'
import { complaintsAPI, reportsAPI, logsAPI, genId } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate, formatDateTime } from '../../utils/helpers'

export default function AssignedComplaint() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [complaint, setComplaint] = useState(null)
  const [existingReport, setExistingReport] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [accepting, setAccepting] = useState(false)
  const [toast, setToast] = useState(null)
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false)
  const [form, setForm] = useState({ summary: '', findings: '', recommendation: '' })
  const [errors, setErrors] = useState({})

  const refreshAll = async () => {
    const [cRes, rRes, lRes] = await Promise.all([
      complaintsAPI.getById(id),
      reportsAPI.getByComplaint(id),
      logsAPI.getByComplaint(id),
    ])
    setComplaint(cRes.data)
    const r = rRes.data[0] || null
    setExistingReport(r)
    if (r) {
      setForm({
        summary: r.summary || '',
        findings: r.findings || '',
        recommendation: r.recommendation || '',
      })
    }
    setLogs(lRes.data.sort((a, b) => new Date(a.performedAt) - new Date(b.performedAt)))
  }

  useEffect(() => {
    refreshAll()
      .then(() => {
        // Guard: redirect if not assigned to this investigator
        // (checked after state is set via complaint check below)
      })
      .catch(() => navigate('/investigator/dashboard'))
      .finally(() => setLoading(false))
  }, [id])

  // After load, guard ownership
  useEffect(() => {
    if (complaint && complaint.assignedInvestigatorId !== user.id) {
      navigate('/investigator/dashboard')
    }
  }, [complaint, user.id, navigate])

  // ── Accept Case ──────────────────────────────────────────────────────────
  const handleAccept = async () => {
    setShowAcceptConfirm(false)
    setAccepting(true)
    try {
      await complaintsAPI.update(id, {
        status: 'CASE ACCEPTED',
        investigatorAccepted: true,
        acceptedAt: new Date().toISOString(),
      })
      await logsAPI.create({
        id: genId('l'),
        complaintId: id,
        action: `Case accepted by investigator ${user.name}`,
        performedBy: user.id,
        performedAt: new Date().toISOString(),
      })
      await refreshAll()
      setToast({ type: 'success', message: 'Case accepted. You may now begin your investigation.' })
    } catch {
      setToast({ type: 'error', message: 'Failed to accept case. Please try again.' })
    } finally {
      setAccepting(false)
    }
  }

  // ── Begin Investigation ──────────────────────────────────────────────────
  const handleBeginInvestigation = async () => {
    try {
      await complaintsAPI.update(id, { status: 'INVESTIGATION IN PROGRESS' })
      await logsAPI.create({
        id: genId('l'),
        complaintId: id,
        action: `Investigation started by ${user.name}`,
        performedBy: user.id,
        performedAt: new Date().toISOString(),
      })
      await refreshAll()
      setToast({ type: 'success', message: 'Investigation started.' })
    } catch {
      setToast({ type: 'error', message: 'Failed to update status.' })
    }
  }

  // ── Validate Report Form ─────────────────────────────────────────────────
  const validate = () => {
    const e = {}
    if (!form.summary.trim() || form.summary.trim().length < 20)
      e.summary = 'Please provide an investigation summary (at least 20 characters).'
    if (!form.findings.trim() || form.findings.trim().length < 20)
      e.findings = 'Please provide detailed findings (at least 20 characters).'
    if (!form.recommendation.trim() || form.recommendation.trim().length < 20)
      e.recommendation = 'Please provide a recommendation (at least 20 characters).'
    return e
  }

  // ── Submit Report ────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSubmitting(true)
    try {
      const reportPayload = {
        complaintId: id,
        investigatorId: user.id,
        summary: form.summary.trim(),
        findings: form.findings.trim(),
        recommendation: form.recommendation.trim(),
        submittedAt: new Date().toISOString(),
      }
      if (existingReport) {
        await reportsAPI.update(existingReport.id, reportPayload)
      } else {
        await reportsAPI.create({ id: genId('r'), ...reportPayload })
      }
      await complaintsAPI.update(id, { status: 'REPORT SUBMITTED' })
      await logsAPI.create({
        id: genId('l'),
        complaintId: id,
        action: `Investigation report submitted by ${user.name}`,
        performedBy: user.id,
        performedAt: new Date().toISOString(),
      })
      await refreshAll()
      setToast({ type: 'success', message: 'Investigation report submitted successfully.' })
    } catch {
      setToast({ type: 'error', message: 'Failed to submit report. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────
  if (loading) return <DashboardLayout title="Case Details"><LoadingSpinner /></DashboardLayout>
  if (!complaint) return null

  const isAssigned = complaint.status === 'ASSIGNED TO INVESTIGATOR' && !complaint.investigatorAccepted
  const isAccepted = complaint.status === 'CASE ACCEPTED'
  const isInProgress = complaint.status === 'INVESTIGATION IN PROGRESS'
  const isReportSubmitted = ['REPORT SUBMITTED', 'AWAITING PRESIDENTIAL APPROVAL', 'RECOMMENDATION APPROVED'].includes(complaint.status)
  const canSubmitReport = isInProgress && !isReportSubmitted

  return (
    <DashboardLayout title="Case Details">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showAcceptConfirm && (
        <ConfirmDialog
          title="Accept This Case?"
          message={`By accepting case ${complaint.referenceNumber}, you confirm that you will conduct a thorough investigation and submit your findings. This cannot be undone.`}
          confirmLabel="Accept Case"
          onConfirm={handleAccept}
          onCancel={() => setShowAcceptConfirm(false)}
        />
      )}

      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        {/* ── Complaint Header Card ── */}
        <div className="card card-padded" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <code style={{
                fontSize: 11, background: 'var(--color-bg)', padding: '3px 8px',
                borderRadius: 4, color: 'var(--color-text-muted)', display: 'block', marginBottom: 8,
              }}>
                {complaint.referenceNumber}
              </code>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 8 }}>
                {complaint.title}
              </h2>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--color-text-muted)' }}>
                  <Calendar size={12} /> Incident: {formatDate(complaint.incidentDate)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--color-text-muted)' }}>
                  <Hash size={12} /> Submitted: {formatDateTime(complaint.submittedAt)}
                </span>
                {complaint.acceptedAt && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--color-text-muted)' }}>
                    <CheckCircle size={12} color="#16a34a" /> Accepted: {formatDateTime(complaint.acceptedAt)}
                  </span>
                )}
              </div>
            </div>
            <StatusBadge status={complaint.status} />
          </div>

          <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
              Complaint Description
            </div>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>
              {complaint.description}
            </p>
          </div>
        </div>

        {/* ── STEP 1: Accept Case ── */}
        {isAssigned && (
          <div className="card card-padded" style={{ marginBottom: 20, borderLeft: '4px solid #ea580c' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ClipboardList size={22} color="#ea580c" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 6 }}>
                  Action Required: Accept This Case
                </h3>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: 16 }}>
                  This case has been assigned to you by Gender Affairs. Review the complaint description above,
                  then accept the case to officially begin your investigation.
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowAcceptConfirm(true)}
                  disabled={accepting}
                  style={{ gap: 8 }}
                >
                  <PlayCircle size={16} />
                  {accepting ? 'Accepting…' : 'Accept Case'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: Begin Investigation (after acceptance) ── */}
        {isAccepted && (
          <div className="card card-padded" style={{ marginBottom: 20, borderLeft: '4px solid #0369a1' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Search size={22} color="#0369a1" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 6 }}>
                  Case Accepted — Begin Investigation
                </h3>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: 16 }}>
                  You have accepted this case. Click below to mark it as under active investigation and unlock the report submission form.
                </p>
                <button className="btn btn-primary" onClick={handleBeginInvestigation} style={{ gap: 8 }}>
                  <PlayCircle size={16} /> Begin Investigation
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: Investigation Report Form ── */}
        {(isInProgress || isReportSubmitted) && (
          <div className="card card-padded" style={{ marginBottom: 20 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12,
              marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--color-border)',
            }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={21} color="#16a34a" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  Investigation Report
                </h3>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                  Document your findings and recommendation for this case
                </p>
              </div>
              {/* Report meta */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--color-text-muted)' }}>
                <User size={13} /> {user.name}
              </div>
              {isReportSubmitted && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#16a34a', fontWeight: 600 }}>
                  <CheckCircle size={16} /> Submitted
                </div>
              )}
            </div>

            {/* Report identity block */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
              marginBottom: 20, background: 'var(--color-bg)', borderRadius: 8, padding: '12px 16px',
              fontSize: 12, color: 'var(--color-text-muted)',
            }}>
              <div><strong style={{ color: 'var(--color-text-primary)' }}>Investigator:</strong> {user.name}</div>
              <div><strong style={{ color: 'var(--color-text-primary)' }}>Case Reference:</strong> {complaint.referenceNumber}</div>
              <div><strong style={{ color: 'var(--color-text-primary)' }}>Report Date:</strong> {existingReport ? formatDateTime(existingReport.submittedAt) : 'Upon submission'}</div>
              <div><strong style={{ color: 'var(--color-text-primary)' }}>Complaint Title:</strong> {complaint.title}</div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Investigation Summary */}
              <div className="form-group">
                <label className="form-label">
                  Investigation Summary <span>*</span>
                </label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 100 }}
                  placeholder="Provide a brief overview of the investigation process — what was done, who was contacted, and what sources were reviewed."
                  value={form.summary}
                  onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
                  disabled={isReportSubmitted}
                />
                {errors.summary && (
                  <span className="form-error"><AlertCircle size={12} />{errors.summary}</span>
                )}
              </div>

              {/* Findings */}
              <div className="form-group">
                <label className="form-label">
                  Investigation Findings <span>*</span>
                </label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 160 }}
                  placeholder="Detail your findings. Include evidence gathered, witness statements, and any other relevant facts discovered during the investigation."
                  value={form.findings}
                  onChange={e => setForm(f => ({ ...f, findings: e.target.value }))}
                  disabled={isReportSubmitted}
                />
                {errors.findings && (
                  <span className="form-error"><AlertCircle size={12} />{errors.findings}</span>
                )}
              </div>

              {/* Recommendation */}
              <div className="form-group">
                <label className="form-label">
                  Recommendation <span>*</span>
                </label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 120 }}
                  placeholder="State your recommended course of action based on the investigation findings."
                  value={form.recommendation}
                  onChange={e => setForm(f => ({ ...f, recommendation: e.target.value }))}
                  disabled={isReportSubmitted}
                />
                {errors.recommendation && (
                  <span className="form-error"><AlertCircle size={12} />{errors.recommendation}</span>
                )}
              </div>

              {/* Submit button — only while in progress, not yet submitted */}
              {canSubmitReport && (
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                  <button type="submit" className="btn btn-success" disabled={submitting} style={{ gap: 8 }}>
                    <FileText size={15} />
                    {submitting ? 'Submitting…' : 'Submit Final Report to Gender Affairs'}
                  </button>
                </div>
              )}

              {/* Submitted confirmation banner */}
              {isReportSubmitted && (
                <div style={{
                  background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: 8,
                  padding: '14px 18px', fontSize: 13, color: '#15803d',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <CheckCircle size={17} />
                  <div>
                    <strong>Report submitted</strong> on {formatDateTime(existingReport?.submittedAt)}.
                    The Gender Affairs Officer will review and forward it to the President.
                    {complaint.status === 'RECOMMENDATION APPROVED' && (
                      <span style={{ display: 'block', marginTop: 4, fontWeight: 600, color: '#15803d' }}>
                        ✓ Recommendation has been approved by the President.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>
        )}

        {/* ── Case Timeline ── */}
        {logs.length > 0 && (
          <div className="card card-padded">
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 16 }}>
              Case Timeline
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {logs.map((log, i) => (
                <div key={log.id} style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: i < logs.length - 1 ? 20 : 0 }}>
                  {i < logs.length - 1 && (
                    <div style={{ position: 'absolute', left: 7, top: 20, bottom: 0, width: 2, background: 'var(--color-border)' }} />
                  )}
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
    </DashboardLayout>
  )
}

// small inline icon
function Search(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  )
}
