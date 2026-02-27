import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, FolderKanban, CheckSquare, BarChart3,
    Zap, LogOut, Settings, Brain, ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/useAuthStore'
import useAppStore from '../../store/useAppStore'

const navGroups = [
    {
        label: 'Overview',
        items: [
            { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', badge: null },
            { to: '/analytics', icon: BarChart3, label: 'Analytics', badge: null },
        ],
    },
    {
        label: 'Work',
        items: [
            { to: '/projects', icon: FolderKanban, label: 'Projects', badge: 'projects' },
            { to: '/tasks', icon: CheckSquare, label: 'All Tasks', badge: 'tasks' },
        ],
    },
    {
        label: 'Intelligence',
        items: [
            { to: '/analytics', icon: Brain, label: 'AI Insights', badge: null },
        ],
    },
]

export default function Layout() {
    const navigate = useNavigate()
    const user = useAuthStore((s) => s.user)
    const logout = useAuthStore((s) => s.logout)
    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)
    const getOverdueTasks = useAppStore((s) => s.getOverdueTasks)

    const overdueTasks = getOverdueTasks()

    const getBadge = (key) => {
        if (key === 'projects') return projects.length || null
        if (key === 'tasks') return tasks.length || null
        return null
    }

    const getAlert = (to) => {
        if (to === '/tasks' && overdueTasks.length > 0) return overdueTasks.length
        return null
    }

    const handleLogout = () => {
        logout()
        toast.success('Signed out')
        navigate('/login', { replace: true })
    }

    return (
        <div className="app-layout">
            {/* ── Sidebar ── */}
            <aside className="sidebar">
                {/* Logo */}
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Zap size={18} color="white" />
                    </div>
                    <span className="sidebar-logo-text">TaskSphere</span>
                </div>

                {/* Nav */}
                <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto' }}>
                    {navGroups.map((group) => (
                        <div key={group.label}>
                            <div className="sidebar-section-label">{group.label}</div>
                            {group.items.map(({ to, icon: Icon, label, badge }) => {
                                const count = getBadge(badge)
                                const alert = getAlert(to)
                                return (
                                    <NavLink
                                        key={to + label}
                                        to={to}
                                        className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                                    >
                                        <Icon size={16} />
                                        <span style={{ flex: 1 }}>{label}</span>
                                        {alert ? (
                                            <span className="nav-badge nav-badge-alert">{alert}</span>
                                        ) : count ? (
                                            <span className="nav-badge">{count}</span>
                                        ) : null}
                                    </NavLink>
                                )
                            })}
                        </div>
                    ))}

                    {/* Projects list in sidebar */}
                    {projects.length > 0 && (
                        <div style={{ marginTop: 4 }}>
                            <div className="sidebar-section-label">Recent Projects</div>
                            {projects.slice(0, 4).map((p) => (
                                <NavLink
                                    key={p.id}
                                    to={`/projects/${p.id}`}
                                    className={({ isActive }) => `nav-item nav-item-project${isActive ? ' active' : ''}`}
                                >
                                    <div
                                        className="project-dot"
                                        style={{
                                            background: p.priority === 'High' ? '#ef4444' : p.priority === 'Medium' ? '#f59e0b' : '#10b981'
                                        }}
                                    />
                                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>
                                        {p.title}
                                    </span>
                                    <ChevronRight size={11} style={{ flexShrink: 0, opacity: 0.4 }} />
                                </NavLink>
                            ))}
                        </div>
                    )}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    {/* AI status */}
                    <div className="ai-badge" style={{ marginBottom: 8 }}>
                        <div className="ai-badge-dot" />
                        <div>
                            <div className="ai-badge-text">AI Active</div>
                            <div className="ai-badge-sub">Groq · LLaMA 3.3-70B</div>
                        </div>
                    </div>

                    {/* Settings link */}
                    <NavLink
                        to="/settings"
                        className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                        style={{ marginBottom: 8 }}
                    >
                        <Settings size={15} />
                        Settings
                    </NavLink>

                    {/* User card */}
                    {user && (
                        <div className="sidebar-user-card">
                            <div className="sidebar-avatar">{user.avatar}</div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="sidebar-user-name">{user.name}</div>
                                <div className="sidebar-user-role">{user.role}</div>
                            </div>
                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={handleLogout}
                                title="Sign out"
                                style={{ color: '#94a3b8', flexShrink: 0, padding: 5 }}
                            >
                                <LogOut size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main ── */}
            <main className="main-content">
                {/* Top Header */}
                <header className="app-header">
                    <div className="app-header-left">
                        {user && (
                            <div>
                                <div className="header-greeting">
                                    Welcome back,{' '}
                                    <span style={{ color: '#6366f1', fontWeight: 800 }}>
                                        {user.name.split(' ')[0]}
                                    </span>{' '}
                                    👋
                                </div>
                                <div className="header-role">
                                    {user.role} · {user.company}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="app-header-right">
                        {overdueTasks.length > 0 && (
                            <div
                                className="header-alert-pill"
                                onClick={() => navigate('/tasks')}
                                style={{ cursor: 'pointer' }}
                                title="View overdue tasks"
                            >
                                <span className="header-alert-dot" />
                                {overdueTasks.length} overdue
                            </div>
                        )}
                        <div className="header-user-pill">
                            <div className="header-avatar">{user?.avatar}</div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{user?.name}</div>
                                <div style={{ fontSize: 11, color: '#94a3b8' }}>{user?.role}</div>
                            </div>
                        </div>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={handleLogout}
                            id="logout-btn"
                        >
                            <LogOut size={13} />
                            Sign Out
                        </button>
                    </div>
                </header>

                <Outlet />
            </main>
        </div>
    )
}
