import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, FileText, Search, ClipboardList,
  CheckSquare, LogOut, Menu, X, Shield, ChevronRight, User
} from 'lucide-react'

const NAV_ITEMS = {
  reporter: [
    { label: 'Dashboard', path: '/reporter/dashboard', icon: LayoutDashboard },
    { label: 'Submit Complaint', path: '/reporter/submit', icon: FileText },
    { label: 'My Complaints', path: '/reporter/complaints', icon: ClipboardList },
  ],
  gender_affairs: [
    { label: 'Dashboard', path: '/gender-affairs/dashboard', icon: LayoutDashboard },
    { label: 'Investigation Reports', path: '/gender-affairs/reports', icon: Search },
  ],
  investigator: [
    { label: 'Dashboard', path: '/investigator/dashboard', icon: LayoutDashboard },
  ],
  president: [
    { label: 'Dashboard', path: '/president/dashboard', icon: LayoutDashboard },
  ],
}

const ROLE_LABELS = {
  reporter: 'Reporter',
  gender_affairs: 'Gender Affairs',
  investigator: 'Investigator',
  president: 'President',
}

const ROLE_COLORS = {
  reporter: '#0d9488',
  gender_affairs: '#0f2d5e',
  investigator: '#7c3aed',
  president: '#b45309',
}

export default function DashboardLayout({ children, title }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = NAV_ITEMS[user?.role] || []
  const roleColor = ROLE_COLORS[user?.role] || '#0f2d5e'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 40,
          display: 'none',
        }} className="mobile-overlay" />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 260, background: 'var(--color-primary)', flexShrink: 0,
        display: 'flex', flexDirection: 'column', position: 'fixed',
        top: 0, left: 0, bottom: 0, zIndex: 50,
        transition: 'transform 0.25s ease',
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(0)',
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={20} color="#fff" />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1 }}>HerVoice Lite</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 2 }}>University Reporting</div>
            </div>
          </div>
        </div>

        {/* Role badge */}
        <div style={{ padding: '12px 20px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.1)', borderRadius: 8,
            padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <User size={15} color="#fff" />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10 }}>
                {ROLE_LABELS[user?.role]}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px 12px', overflowY: 'auto' }}>
          {navItems.map(({ label, path, icon: Icon }) => {
            const active = location.pathname === path || location.pathname.startsWith(path + '/')
            return (
              <Link key={path} to={path} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8, marginBottom: 2,
                color: active ? '#fff' : 'rgba(255,255,255,0.65)',
                background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                fontWeight: active ? 600 : 400, fontSize: 14,
                transition: 'all 0.15s',
              }}>
                <Icon size={17} />
                <span style={{ flex: 1 }}>{label}</span>
                {active && <ChevronRight size={14} />}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px 12px 20px' }}>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8, background: 'rgba(220,38,38,0.15)',
            color: '#fca5a5', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, marginLeft: 260, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Topbar */}
        <header style={{
          height: 64, background: '#fff',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px', position: 'sticky', top: 0, zIndex: 30,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-primary)' }}>{title}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              background: 'var(--color-bg)', border: '1px solid var(--color-border)',
              borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 500,
              color: 'var(--color-text-secondary)',
            }}>
              {ROLE_LABELS[user?.role]}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '32px' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
