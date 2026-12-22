// localStorage keys
const KEYS = {
  USERS: 'hv_users',
  COMPLAINTS: 'hv_complaints',
  REPORTS: 'hv_reports',
  LOGS: 'hv_logs',
  SESSION: 'hv_session',
  INITIALIZED: 'hv_initialized',
};

// ── Seed data ──────────────────────────────────────────────────────────────
const SEED_USERS = [
  {
    id: 'u1',
    name: 'Gender Affairs Officer',
    email: 'gender@demo.com',
    password: 'demo123',
    role: 'gender_affairs',
    createdAt: '2024-01-10T08:00:00.000Z',
  },
  {
    id: 'u2',
    name: 'Dr. Samuel Osei',
    email: 'investigator@demo.com',
    password: 'demo123',
    role: 'investigator',
    createdAt: '2024-01-10T08:00:00.000Z',
  },
  {
    id: 'u3',
    name: 'Prof. Abena Mensah',
    email: 'president@demo.com',
    password: 'demo123',
    role: 'president',
    createdAt: '2024-01-10T08:00:00.000Z',
  },
  {
    id: 'u4',
    name: 'Akosua Boateng',
    email: 'reporter@demo.com',
    password: 'demo123',
    role: 'reporter',
    createdAt: '2024-01-15T10:30:00.000Z',
  },
];

const SEED_COMPLAINTS = [
  {
    id: 'c1',
    referenceNumber: 'HVL-2024-0001',
    reporterId: 'u4',
    title: 'Inappropriate comments during lecture',
    description:
      'During a lecture on February 3rd, a lecturer made several inappropriate and demeaning comments directed at female students. The remarks were humiliating and created a hostile learning environment. Multiple students witnessed the incident.',
    incidentDate: '2024-02-03',
    submittedAt: '2024-02-05T09:14:00.000Z',
    status: 'RECOMMENDATION APPROVED',
    assignedInvestigatorId: 'u2',
    forwardedToPresident: true,
    approvedAt: '2024-02-20T14:30:00.000Z',
  },
  {
    id: 'c2',
    referenceNumber: 'HVL-2024-0002',
    reporterId: 'u4',
    title: 'Unwanted physical contact in lab session',
    description:
      'A teaching assistant repeatedly made unwanted physical contact under the pretext of helping with lab equipment. This occurred on two separate occasions in the chemistry laboratory. The behavior was unwelcome and made me feel unsafe.',
    incidentDate: '2024-02-10',
    submittedAt: '2024-02-11T14:22:00.000Z',
    status: 'AWAITING PRESIDENTIAL APPROVAL',
    assignedInvestigatorId: 'u2',
    forwardedToPresident: true,
    approvedAt: null,
  },
  {
    id: 'c3',
    referenceNumber: 'HVL-2024-0003',
    reporterId: 'u4',
    title: 'Harassment via university email',
    description:
      'I have been receiving unsolicited and inappropriate messages through my university email from an individual who identified themselves as a senior staff member. The messages contain inappropriate personal requests and have made me uncomfortable attending campus.',
    incidentDate: '2024-02-14',
    submittedAt: '2024-02-15T11:05:00.000Z',
    status: 'INVESTIGATION IN PROGRESS',
    assignedInvestigatorId: 'u2',
    forwardedToPresident: false,
    approvedAt: null,
  },
  {
    id: 'c4',
    referenceNumber: 'HVL-2024-0004',
    reporterId: 'u4',
    title: 'Discriminatory grading practices',
    description:
      'I believe my academic work has been graded unfairly compared to male peers. Despite submitting equivalent or superior work, I consistently receive lower marks. When I raised the issue, the lecturer dismissed my concern in a condescending manner.',
    incidentDate: '2024-02-18',
    submittedAt: '2024-02-19T16:40:00.000Z',
    status: 'SUBMITTED',
    assignedInvestigatorId: null,
    forwardedToPresident: false,
    approvedAt: null,
  },
];

const SEED_REPORTS = [
  {
    id: 'r1',
    complaintId: 'c1',
    investigatorId: 'u2',
    findings:
      'Investigation confirmed the incident occurred as described. Three witnesses corroborated the complainant\'s account. The lecturer admitted to making the remarks but claimed they were "merely jokes." A review of the classroom environment revealed a pattern of similar behavior reported informally by other students.',
    recommendation:
      'The lecturer should receive a formal written warning, undergo mandatory sensitization training, and be placed under supervision for one academic semester. A formal apology to affected students is also recommended.',
    submittedAt: '2024-02-15T10:00:00.000Z',
  },
  {
    id: 'r2',
    complaintId: 'c2',
    investigatorId: 'u2',
    findings:
      'The investigation found credible evidence supporting the complainant\'s account. CCTV footage from the laboratory corridor and testimony from two other students confirmed inappropriate physical contact occurred on both dates. The teaching assistant denied intent but acknowledged the contact.',
    recommendation:
      'The teaching assistant should be immediately suspended from student-facing duties pending a disciplinary hearing. Counseling support should be made available to the complainant. The department should review its laboratory supervision protocols.',
    submittedAt: '2024-02-18T15:30:00.000Z',
  },
];

const SEED_LOGS = [
  {
    id: 'l1',
    complaintId: 'c1',
    action: 'Complaint submitted',
    performedBy: 'u4',
    performedAt: '2024-02-05T09:14:00.000Z',
  },
  {
    id: 'l2',
    complaintId: 'c1',
    action: 'Status changed to UNDER REVIEW',
    performedBy: 'u1',
    performedAt: '2024-02-06T10:00:00.000Z',
  },
  {
    id: 'l3',
    complaintId: 'c1',
    action: 'Assigned to investigator Dr. Samuel Osei',
    performedBy: 'u1',
    performedAt: '2024-02-07T11:00:00.000Z',
  },
  {
    id: 'l4',
    complaintId: 'c1',
    action: 'Investigation report submitted',
    performedBy: 'u2',
    performedAt: '2024-02-15T10:00:00.000Z',
  },
  {
    id: 'l5',
    complaintId: 'c1',
    action: 'Report forwarded to President',
    performedBy: 'u1',
    performedAt: '2024-02-17T09:00:00.000Z',
  },
  {
    id: 'l6',
    complaintId: 'c1',
    action: 'Recommendation approved by President',
    performedBy: 'u3',
    performedAt: '2024-02-20T14:30:00.000Z',
  },
];

// ── Init ───────────────────────────────────────────────────────────────────
export function initializeData() {
  if (localStorage.getItem(KEYS.INITIALIZED)) return;
  localStorage.setItem(KEYS.USERS, JSON.stringify(SEED_USERS));
  localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(SEED_COMPLAINTS));
  localStorage.setItem(KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
  localStorage.setItem(KEYS.LOGS, JSON.stringify(SEED_LOGS));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

export function resetData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  initializeData();
}

// ── Generic helpers ────────────────────────────────────────────────────────
function getAll(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}

function saveAll(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(prefix) {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
}

// ── Users ──────────────────────────────────────────────────────────────────
export const userService = {
  getAll: () => getAll(KEYS.USERS),
  findByEmail: (email) => getAll(KEYS.USERS).find(u => u.email.toLowerCase() === email.toLowerCase()),
  findById: (id) => getAll(KEYS.USERS).find(u => u.id === id),
  getByRole: (role) => getAll(KEYS.USERS).filter(u => u.role === role),

  register(name, email, password) {
    const users = getAll(KEYS.USERS);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: generateId('u'),
      name,
      email,
      password,
      role: 'reporter',
      createdAt: new Date().toISOString(),
    };
    saveAll(KEYS.USERS, [...users, newUser]);
    return newUser;
  },

  login(email, password) {
    const user = getAll(KEYS.USERS).find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) throw new Error('Invalid email or password.');
    const { password: _, ...safeUser } = user;
    return safeUser;
  },
};

// ── Session ────────────────────────────────────────────────────────────────
export const sessionService = {
  get() {
    try { return JSON.parse(localStorage.getItem(KEYS.SESSION)); }
    catch { return null; }
  },
  set(user) {
    localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(KEYS.SESSION);
  },
};

// ── Complaints ─────────────────────────────────────────────────────────────
export const complaintService = {
  getAll: () => getAll(KEYS.COMPLAINTS),
  findById: (id) => getAll(KEYS.COMPLAINTS).find(c => c.id === id),
  getByReporter: (reporterId) => getAll(KEYS.COMPLAINTS).filter(c => c.reporterId === reporterId),
  getByInvestigator: (invId) => getAll(KEYS.COMPLAINTS).filter(c => c.assignedInvestigatorId === invId),
  getForwardedToPresident: () => getAll(KEYS.COMPLAINTS).filter(c => c.forwardedToPresident),

  create(reporterId, { title, description, incidentDate }) {
    const all = getAll(KEYS.COMPLAINTS);
    const year = new Date().getFullYear();
    const num = String(all.length + 1).padStart(4, '0');
    const complaint = {
      id: generateId('c'),
      referenceNumber: `HVL-${year}-${num}`,
      reporterId,
      title,
      description,
      incidentDate: incidentDate || null,
      submittedAt: new Date().toISOString(),
      status: 'SUBMITTED',
      assignedInvestigatorId: null,
      forwardedToPresident: false,
      approvedAt: null,
    };
    saveAll(KEYS.COMPLAINTS, [...all, complaint]);
    logService.add(complaint.id, 'Complaint submitted', reporterId);
    return complaint;
  },

  update(id, fields) {
    const all = getAll(KEYS.COMPLAINTS);
    const idx = all.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found.');
    all[idx] = { ...all[idx], ...fields };
    saveAll(KEYS.COMPLAINTS, all);
    return all[idx];
  },

  setUnderReview(id, officerId) {
    const c = this.update(id, { status: 'UNDER REVIEW' });
    logService.add(id, 'Status changed to UNDER REVIEW', officerId);
    return c;
  },

  assignInvestigator(id, investigatorId, officerId) {
    const c = this.update(id, {
      status: 'ASSIGNED TO INVESTIGATOR',
      assignedInvestigatorId: investigatorId,
    });
    const inv = userService.findById(investigatorId);
    logService.add(id, `Assigned to investigator ${inv?.name || investigatorId}`, officerId);
    return c;
  },

  setInProgress(id, investigatorId) {
    const c = this.update(id, { status: 'INVESTIGATION IN PROGRESS' });
    logService.add(id, 'Investigation started', investigatorId);
    return c;
  },

  forwardToPresident(id, officerId) {
    const c = this.update(id, {
      status: 'AWAITING PRESIDENTIAL APPROVAL',
      forwardedToPresident: true,
    });
    logService.add(id, 'Report forwarded to President', officerId);
    return c;
  },

  approve(id, presidentId) {
    const c = this.update(id, {
      status: 'RECOMMENDATION APPROVED',
      approvedAt: new Date().toISOString(),
    });
    logService.add(id, 'Recommendation approved by President', presidentId);
    return c;
  },
};

// ── Investigation Reports ──────────────────────────────────────────────────
export const reportService = {
  getAll: () => getAll(KEYS.REPORTS),
  findByComplaint: (complaintId) => getAll(KEYS.REPORTS).find(r => r.complaintId === complaintId),
  getByInvestigator: (invId) => getAll(KEYS.REPORTS).filter(r => r.investigatorId === invId),

  submit(complaintId, investigatorId, { findings, recommendation }) {
    const all = getAll(KEYS.REPORTS);
    const existing = all.findIndex(r => r.complaintId === complaintId);
    const report = {
      id: existing >= 0 ? all[existing].id : generateId('r'),
      complaintId,
      investigatorId,
      findings,
      recommendation,
      submittedAt: new Date().toISOString(),
    };
    if (existing >= 0) { all[existing] = report; }
    else { all.push(report); }
    saveAll(KEYS.REPORTS, all);
    complaintService.update(complaintId, { status: 'REPORT SUBMITTED' });
    logService.add(complaintId, 'Investigation report submitted', investigatorId);
    return report;
  },
};

// ── Activity Logs ──────────────────────────────────────────────────────────
export const logService = {
  getAll: () => getAll(KEYS.LOGS),
  getByComplaint: (complaintId) =>
    getAll(KEYS.LOGS)
      .filter(l => l.complaintId === complaintId)
      .sort((a, b) => new Date(a.performedAt) - new Date(b.performedAt)),

  add(complaintId, action, performedBy) {
    const all = getAll(KEYS.LOGS);
    const entry = {
      id: generateId('l'),
      complaintId,
      action,
      performedBy,
      performedAt: new Date().toISOString(),
    };
    saveAll(KEYS.LOGS, [...all, entry]);
    return entry;
  },
};
