import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Legend
} from 'recharts'
import {
    FolderKanban, CheckCircle2, AlertTriangle, Clock,
    ShieldAlert, TrendingUp, ArrowRight, Plus, Zap
} from 'lucide-react'
import useAppStore from '../store/useAppStore'
import useAuthStore from '../store/useAuthStore'
import { formatDate, getStatusDistribution, getPriorityDistribution } from '../utils/helpers'

const PIE_COLORS = ['#94a3b8', '#8b5cf6', '#10b981', '#ef4444']
const BAR_COLORS = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' }

const StatCard = ({ label, value, icon: Icon, color, bg, deltaLabel }) => (
    <div className="stat-card" style={{ '--card-accent': color }}>
        <div className="stat-icon" style={{ background: bg }}>
            <Icon size={18} color={color} />
        </div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {deltaLabel && (
            <div className="stat-delta" style={{ color }}>{deltaLabel}</div>
        )}
    </div>
)

export default function DashboardPage() {
    const navigate = useNavigate()
    const user = useAuthStore((s) => s.user)
    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)
    const getOverdueTasks = useAppStore((s) => s.getOverdueTasks)
    const getTasksDueThisWeek = useAppStore((s) => s.getTasksDueThisWeek)
    const getProjectsAtRisk = useAppStore((s) => s.getProjectsAtRisk)

    const overdue = useMemo(() => getOverdueTasks(), [tasks])
    const dueThisWeek = useMemo(() => getTasksDueThisWeek(), [tasks])
    const atRisk = useMemo(() => getProjectsAtRisk(), [projects, tasks])
    const statusData = useMemo(() => getStatusDistribution(tasks), [tasks])
    const priorityData = useMemo(() => getPriorityDistribution(tasks), [tasks])

    const completedProjects = projects.filter((p) => p.status === 'Completed').length
    const recentProjects = [...projects].slice(0, 5)

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

    const stats = [
        { label: 'Total Projects', value: projects.length, icon: FolderKanban, color: '#6366f1', bg: '#eef2ff', deltaLabel: `${completedProjects} completed` },
        { label: 'Total Tasks', value: tasks.length, icon: CheckCircle2, color: '#10b981', bg: '#f0fdf4', deltaLabel: `${tasks.filter(t => t.status === 'Completed').length} done` },
        { label: 'Overdue Tasks', value: overdue.length, icon: AlertTriangle, color: '#ef4444', bg: '#fef2f2', deltaLabel: overdue.length > 0 ? 'Needs attention' : 'All on track ✓' },
        { label: 'Due This Week', value: dueThisWeek.length, icon: Clock, color: '#f59e0b', bg: '#fffbeb', deltaLabel: 'Upcoming' },
        { label: 'At Risk', value: atRisk.length, icon: ShieldAlert, color: '#8b5cf6', bg: '#f5f3ff', deltaLabel: atRisk.length > 0 ? 'Review needed' : 'Healthy' },
        { label: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length, icon: TrendingUp, color: '#06b6d4', bg: '#ecfeff', deltaLabel: 'Active tasks' },
    ]

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Your project health at a glance</p>
            </div>

            <div className="page-content">

                {/* Welcome Banner */}
                <div className="dashboard-welcome-banner">
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div className="banner-title">{greeting}, {user?.name?.split(' ')[0]} 👋</div>
                        <div className="banner-sub">
                            {projects.length === 0
                                ? 'Create your first project to get started with TaskSphere.'
                                : `You have ${tasks.filter(t => t.status === 'In Progress').length} active tasks and ${overdue.length} overdue.`}
                        </div>
                    </div>
                    <div className="flex items-center gap-2" style={{ position: 'relative', zIndex: 1, flexShrink: 0 }}>
                        <button
                            className="btn btn-sm"
                            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(10px)' }}
                            onClick={() => navigate('/projects')}
                        >
                            <Plus size={13} /> New Project
                        </button>
                        <button
                            className="btn btn-sm"
                            style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}
                            onClick={() => navigate('/analytics')}
                        >
                            <Zap size={13} /> Analytics
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    {stats.map((s, i) => <StatCard key={i} {...s} />)}
                </div>

                {/* Charts */}
                <div className="chart-grid">
                    <div className="chart-card">
                        <div className="chart-title">Task Status Distribution</div>
                        {tasks.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '32px 0', fontSize: 13 }}>
                                No tasks yet — add tasks to see distribution
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                                        {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % 4]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                                    <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    <div className="chart-card">
                        <div className="chart-title">Tasks by Priority</div>
                        {tasks.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '32px 0', fontSize: 13 }}>
                                No tasks yet — create tasks to see priority breakdown
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={priorityData} barSize={40}>
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                                    <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                                        {priorityData.map((entry, i) => <Cell key={i} fill={BAR_COLORS[entry.name] || '#6366f1'} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Recent Projects */}
                <div className="chart-card">
                    <div className="flex items-center justify-between mb-3">
                        <div className="chart-title" style={{ marginBottom: 0 }}>Recent Projects</div>
                        <div className="flex items-center gap-2">
                            <button className="btn btn-primary btn-sm" onClick={() => navigate('/projects')}>
                                <Plus size={13} /> New Project
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
                                View All <ArrowRight size={13} />
                            </button>
                        </div>
                    </div>

                    {projects.length === 0 ? (
                        <div className="empty-state" style={{ padding: '40px 0' }}>
                            <div className="empty-state-icon"><FolderKanban size={24} color="#94a3b8" /></div>
                            <h3>No projects yet</h3>
                            <p>Start by creating your first project to track progress.</p>
                            <button className="btn btn-primary" onClick={() => navigate('/projects')}>
                                <Plus size={14} /> Create First Project
                            </button>
                        </div>
                    ) : (
                        <div className="table-container" style={{ border: 'none', boxShadow: 'none' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Project</th>
                                        <th>Status</th>
                                        <th>Priority</th>
                                        <th>Deadline</th>
                                        <th>Tasks</th>
                                        <th>Progress</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentProjects.map((p) => {
                                        const pt = tasks.filter((t) => t.project_id === p.id)
                                        const done = pt.filter((t) => t.status === 'Completed').length
                                        const pct = pt.length > 0 ? Math.round((done / pt.length) * 100) : 0
                                        return (
                                            <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${p.id}`)}>
                                                <td><span style={{ fontWeight: 600 }}>{p.title}</span></td>
                                                <td><span className={`badge badge-${p.status.toLowerCase().replace(' ', '')}`}>{p.status}</span></td>
                                                <td><span className={`badge badge-${p.priority.toLowerCase()}`}>{p.priority}</span></td>
                                                <td style={{ color: '#64748b', fontSize: 13 }}>{formatDate(p.deadline)}</td>
                                                <td style={{ fontWeight: 600, color: '#6366f1' }}>{pt.length}</td>
                                                <td style={{ minWidth: 100 }}>
                                                    <div className="flex items-center gap-2">
                                                        <div className="progress-bar" style={{ flex: 1, height: 6 }}>
                                                            <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : 'linear-gradient(90deg, #6366f1, #8b5cf6)' }} />
                                                        </div>
                                                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', minWidth: 28 }}>{pct}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Quick links if overdue or at-risk */}
                {(overdue.length > 0 || atRisk.length > 0) && (
                    <div style={{ display: 'flex', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
                        {overdue.length > 0 && (
                            <div
                                className="card card-padded"
                                style={{ flex: 1, minWidth: 220, cursor: 'pointer', borderLeft: '3px solid #ef4444' }}
                                onClick={() => navigate('/tasks')}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <AlertTriangle size={15} color="#ef4444" />
                                    <span style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>{overdue.length} Overdue Task{overdue.length > 1 ? 's' : ''}</span>
                                </div>
                                <p style={{ fontSize: 12.5, color: '#94a3b8' }}>Click to view and resolve overdue items →</p>
                            </div>
                        )}
                        {atRisk.length > 0 && (
                            <div
                                className="card card-padded"
                                style={{ flex: 1, minWidth: 220, cursor: 'pointer', borderLeft: '3px solid #8b5cf6' }}
                                onClick={() => navigate('/projects')}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <ShieldAlert size={15} color="#8b5cf6" />
                                    <span style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>{atRisk.length} Project{atRisk.length > 1 ? 's' : ''} at Risk</span>
                                </div>
                                <p style={{ fontSize: 12.5, color: '#94a3b8' }}>Review projects and run AI Risk Analysis →</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    )
}
