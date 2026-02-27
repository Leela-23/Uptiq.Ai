import { useState } from 'react'
import { User, Bell, Shield, Palette, Database, Trash2, Save, Check, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../store/useAuthStore'
import useAppStore from '../store/useAppStore'
import { generateSeedData } from '../data/seedData.js'

const DEMO_USER = {
    name: 'Arjun Mehta',
    role: 'Project Manager',
    company: 'TaskSphere Demo Team',
    email: 'arjun.mehta@tasksphere.ai',
    timezone: 'Asia/Kolkata',
}

export default function SettingsPage() {
    const user = useAuthStore((s) => s.user)
    const clearProjects = useAppStore((s) => s.projects)
    const [saved, setSaved] = useState(false)
    const [profile, setProfile] = useState({ ...DEMO_USER })
    const [notifications, setNotifications] = useState({
        overdueAlerts: true,
        weeklySummary: true,
        aiInsights: true,
        projectUpdates: false,
    })
    const [theme, setTheme] = useState('light')

    const handleSave = () => {
        setSaved(true)
        toast.success('Settings saved!')
        setTimeout(() => setSaved(false), 2000)
    }

    const handleClearData = () => {
        if (window.confirm('Clear ALL projects and tasks? This cannot be undone.')) {
            localStorage.removeItem('tasksphere-storage')
            toast.success('All data cleared. Refresh to reset.')
        }
    }

    const handleReseedData = () => {
        if (window.confirm('Replace all data with fresh demo data (120 projects, ~900 tasks)?')) {
            const { projects: p, tasks: t } = generateSeedData()
            localStorage.setItem('tasksphere-storage', JSON.stringify({ state: { projects: p, tasks: t }, version: 0 }))
            toast.success(`Seeded ${p.length} projects & ${t.length} tasks! Refreshing…`)
            setTimeout(() => window.location.reload(), 1200)
        }
    }

    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'data', label: 'Data & Storage', icon: Database },
        { id: 'security', label: 'Security', icon: Shield },
    ]

    const [activeTab, setActiveTab] = useState('profile')

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Settings</h1>
                <p className="page-subtitle">Manage your account, preferences, and data</p>
            </div>

            <div className="page-content">
                <div className="settings-layout">
                    {/* Sidebar tabs */}
                    <div className="settings-sidebar">
                        {tabs.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                className={`settings-tab${activeTab === id ? ' active' : ''}`}
                                onClick={() => setActiveTab(id)}
                            >
                                <Icon size={15} />
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="settings-content">
                        {activeTab === 'profile' && (
                            <div className="settings-card">
                                <div className="settings-card-header">
                                    <div className="settings-avatar-lg">AM</div>
                                    <div>
                                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{profile.name}</div>
                                        <div style={{ fontSize: 13, color: '#64748b', marginTop: 3 }}>{profile.role} · {profile.company}</div>
                                        <div style={{ marginTop: 8 }}>
                                            <span className="badge badge-planning">Demo Account</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="divider" />

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <input className="form-input" value={profile.name} onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email Address</label>
                                        <input className="form-input" value={profile.email} onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))} />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Role</label>
                                        <input className="form-input" value={profile.role} onChange={(e) => setProfile(p => ({ ...p, role: e.target.value }))} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Company</label>
                                        <input className="form-input" value={profile.company} onChange={(e) => setProfile(p => ({ ...p, company: e.target.value }))} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Timezone</label>
                                    <select className="form-select" value={profile.timezone} onChange={(e) => setProfile(p => ({ ...p, timezone: e.target.value }))}>
                                        <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                        <option value="America/New_York">America/New_York (EST)</option>
                                        <option value="Europe/London">Europe/London (GMT)</option>
                                        <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                                    </select>
                                </div>

                                <button className="btn btn-primary" onClick={handleSave}>
                                    {saved ? <Check size={14} /> : <Save size={14} />}
                                    {saved ? 'Saved!' : 'Save Changes'}
                                </button>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="settings-card">
                                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>Notification Preferences</div>
                                {Object.entries(notifications).map(([key, val]) => {
                                    const labels = {
                                        overdueAlerts: { title: 'Overdue Task Alerts', desc: 'Get notified when tasks pass their due date' },
                                        weeklySummary: { title: 'Weekly Summary', desc: 'Receive auto-generated project summaries' },
                                        aiInsights: { title: 'AI Insights', desc: 'Proactive AI recommendations and risk alerts' },
                                        projectUpdates: { title: 'Project Updates', desc: 'Notify on status or priority changes' },
                                    }
                                    return (
                                        <div key={key} className="settings-toggle-row">
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{labels[key].title}</div>
                                                <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 2 }}>{labels[key].desc}</div>
                                            </div>
                                            <button
                                                className={`toggle-switch${val ? ' active' : ''}`}
                                                onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
                                            />
                                        </div>
                                    )
                                })}
                                <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={handleSave}>
                                    <Save size={14} /> Save Preferences
                                </button>
                            </div>
                        )}

                        {activeTab === 'appearance' && (
                            <div className="settings-card">
                                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>Appearance</div>
                                <div className="form-group">
                                    <label className="form-label">Theme</label>
                                    <div className="theme-selector">
                                        {['light', 'system'].map((t) => (
                                            <button
                                                key={t}
                                                className={`theme-option${theme === t ? ' active' : ''}`}
                                                onClick={() => setTheme(t)}
                                            >
                                                <div className={`theme-preview theme-preview-${t}`} />
                                                <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'capitalize', marginTop: 6 }}>{t}</span>
                                                {theme === t && <Check size={12} color="#6366f1" style={{ position: 'absolute', top: 6, right: 6 }} />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Accent Color</label>
                                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                        {['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'].map((c) => (
                                            <button
                                                key={c}
                                                onClick={() => toast.success('Color customisation saved!')}
                                                style={{
                                                    width: 32, height: 32, borderRadius: '50%', background: c,
                                                    border: '3px solid white', boxShadow: '0 0 0 2px ' + c,
                                                    cursor: 'pointer', transition: 'transform 0.15s',
                                                }}
                                                onMouseEnter={e => e.target.style.transform = 'scale(1.15)'}
                                                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'data' && (
                            <div className="settings-card">
                                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#c7d2fe' }}>Data & Storage</div>
                                <div className="data-stat-row">
                                    <div className="data-stat"><div className="data-stat-num">{projects.length}</div><div className="data-stat-label">Projects</div></div>
                                    <div className="data-stat"><div className="data-stat-num">{tasks.length}</div><div className="data-stat-label">Tasks</div></div>
                                    <div className="data-stat"><div className="data-stat-num">{Math.round(JSON.stringify({ projects, tasks }).length / 1024)}KB</div><div className="data-stat-label">Storage Used</div></div>
                                </div>
                                <div className="divider" />
                                <p style={{ fontSize: 13.5, color: 'rgba(148,163,184,0.75)', lineHeight: 1.7, marginBottom: 20 }}>
                                    All data is stored locally in your browser's localStorage. No data is sent to any server.
                                    Your Groq API key is stored securely in environment variables.
                                </p>
                                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                    <button className="btn btn-primary" onClick={handleReseedData}>
                                        <RefreshCw size={14} /> Reload Demo Data
                                    </button>
                                    <button className="btn btn-secondary" onClick={() => {
                                        const data = JSON.stringify({ projects, tasks, exported: new Date().toISOString() }, null, 2)
                                        const blob = new Blob([data], { type: 'application/json' })
                                        const url = URL.createObjectURL(blob)
                                        const a = document.createElement('a'); a.href = url; a.download = 'tasksphere-export.json'; a.click()
                                        toast.success('Data exported!')
                                    }}>
                                        Export Data (JSON)
                                    </button>
                                    <button className="btn btn-danger" onClick={handleClearData}>
                                        <Trash2 size={14} /> Clear All Data
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="settings-card">
                                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>Security & Access</div>
                                <div className="security-info-box">
                                    <Shield size={20} color="#6366f1" />
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 4 }}>Demo Authentication Mode</div>
                                        <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>
                                            This is a demo MVP. Authentication is simulated — no real OAuth or password storage occurs.
                                            Your session is stored only in browser localStorage and is cleared on Sign Out.
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginTop: 20 }}>
                                    <label className="form-label">Groq API Key</label>
                                    <input className="form-input" type="password" placeholder="Set in .env as VITE_GROQ_API_KEY" disabled style={{ opacity: 0.7 }} />
                                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Configure in <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: 4 }}>.env</code> file for AI features to work.</div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Session</label>
                                    <div style={{ fontSize: 13.5, color: '#0f172a', padding: '10px 0' }}>
                                        Logged in as <strong>Arjun Mehta</strong> via {user?.loginProvider || 'Email'} · <span style={{ color: '#10b981', fontWeight: 600 }}>Active</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}
