import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
    Tooltip, ResponsiveContainer, Legend, LineChart, Line,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, AreaChart, Area
} from 'recharts'
import {
    TrendingUp, Target, Zap, Award, Clock, AlertTriangle
} from 'lucide-react'
import useAppStore from '../store/useAppStore'
import { getPriorityDistribution, getStatusDistribution } from '../utils/helpers'

const PIE_COLORS = ['#94a3b8', '#8b5cf6', '#10b981', '#ef4444']
const PRI_COLORS = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' }

export default function AnalyticsPage() {
    const navigate = useNavigate()
    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)
    const getOverdueTasks = useAppStore((s) => s.getOverdueTasks)
    const getTasksDueThisWeek = useAppStore((s) => s.getTasksDueThisWeek)

    const overdue = useMemo(() => getOverdueTasks(), [tasks])
    const dueThisWeek = useMemo(() => getTasksDueThisWeek(), [tasks])

    const statusData = useMemo(() => getStatusDistribution(tasks), [tasks])
    const priorityData = useMemo(() => getPriorityDistribution(tasks), [tasks])

    // Per-project task completion
    const projectPerf = useMemo(() =>
        projects.map((p) => {
            const pt = tasks.filter((t) => t.project_id === p.id)
            const done = pt.filter((t) => t.status === 'Completed').length
            const pct = pt.length > 0 ? Math.round((done / pt.length) * 100) : 0
            return {
                name: p.title.length > 14 ? p.title.slice(0, 14) + '…' : p.title,
                total: pt.length,
                done,
                completion: pct,
            }
        }).sort((a, b) => b.completion - a.completion)
        , [projects, tasks])

    // Effort by project
    const effortData = useMemo(() =>
        projects.map((p) => {
            const pt = tasks.filter((t) => t.project_id === p.id)
            const effort = pt.reduce((s, t) => s + (Number(t.effort) || 0), 0)
            return {
                name: p.title.length > 14 ? p.title.slice(0, 14) + '…' : p.title,
                effort,
            }
        }).filter((d) => d.effort > 0)
        , [projects, tasks])

    // Status grouped by project (radar)
    const radarData = useMemo(() => [
        { subject: 'Completed', value: tasks.filter((t) => t.status === 'Completed').length },
        { subject: 'In Progress', value: tasks.filter((t) => t.status === 'In Progress').length },
        { subject: 'Not Started', value: tasks.filter((t) => t.status === 'Not Started').length },
        { subject: 'Blocked', value: tasks.filter((t) => t.status === 'Blocked').length },
        { subject: 'Overdue', value: overdue.length },
        { subject: 'Due Soon', value: dueThisWeek.length },
    ], [tasks, overdue, dueThisWeek])

    const completionRate = tasks.length > 0
        ? Math.round((tasks.filter((t) => t.status === 'Completed').length / tasks.length) * 100)
        : 0

    const KpiCard = ({ label, value, sub, icon: Icon, color, bg }) => (
        <div className="kpi-card" style={{ '--kpi-color': color }}>
            <div className="kpi-icon" style={{ background: bg }}>
                <Icon size={18} color={color} />
            </div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-label">{label}</div>
            {sub && <div className="kpi-sub">{sub}</div>}
        </div>
    )

    const noData = tasks.length === 0

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Analytics</h1>
                <p className="page-subtitle">Deep-dive into project and task performance metrics</p>
            </div>
            <div className="page-content">

                {/* KPIs */}
                <div className="kpi-grid">
                    <KpiCard label="Overall Completion" value={`${completionRate}%`} sub={`${tasks.filter(t => t.status === 'Completed').length} of ${tasks.length} tasks`} icon={Award} color="#6366f1" bg="#eef2ff" />
                    <KpiCard label="Active Projects" value={projects.filter(p => p.status === 'In Progress').length} sub={`of ${projects.length} total`} icon={Target} color="#10b981" bg="#f0fdf4" />
                    <KpiCard label="Overdue Tasks" value={overdue.length} sub={overdue.length === 0 ? 'All clear ✓' : 'Need attention'} icon={AlertTriangle} color={overdue.length > 0 ? '#ef4444' : '#10b981'} bg={overdue.length > 0 ? '#fef2f2' : '#f0fdf4'} />
                    <KpiCard label="Due This Week" value={dueThisWeek.length} sub="Upcoming deadlines" icon={Clock} color="#f59e0b" bg="#fffbeb" />
                    <KpiCard label="Total Effort" value={`${tasks.reduce((s, t) => s + (Number(t.effort) || 0), 0)}h`} sub="Estimated hours" icon={Zap} color="#8b5cf6" bg="#f5f3ff" />
                    <KpiCard label="Velocity" value={tasks.filter(t => t.status === 'In Progress').length} sub="In-flight tasks" icon={TrendingUp} color="#06b6d4" bg="#ecfeff" />
                </div>

                {noData ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><TrendingUp size={28} color="#94a3b8" /></div>
                        <h3>No data yet</h3>
                        <p>Create projects and tasks to start seeing analytics.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/projects')}>Go to Projects</button>
                    </div>
                ) : (
                    <>
                        {/* Row 1 */}
                        <div className="chart-grid">
                            <div className="chart-card">
                                <div className="chart-title">Task Status Distribution</div>
                                <ResponsiveContainer width="100%" height={230}>
                                    <PieChart>
                                        <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                                            {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % 4]} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                        <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="chart-card">
                                <div className="chart-title">Tasks by Priority</div>
                                <ResponsiveContainer width="100%" height={230}>
                                    <BarChart data={priorityData} barSize={44}>
                                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                            {priorityData.map((entry, i) => <Cell key={i} fill={PRI_COLORS[entry.name] || '#6366f1'} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="chart-grid">
                            <div className="chart-card">
                                <div className="chart-title">Project Completion Rate (%)</div>
                                {projectPerf.length === 0 ? (
                                    <div style={{ textAlign: 'center', color: '#94a3b8', padding: '32px 0', fontSize: 13 }}>No task data</div>
                                ) : (
                                    <ResponsiveContainer width="100%" height={230}>
                                        <BarChart data={projectPerf} layout="vertical" barSize={16}>
                                            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                                            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={90} />
                                            <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                            <Bar dataKey="completion" fill="#6366f1" radius={[0, 6, 6, 0]}>
                                                {projectPerf.map((_, i) => (
                                                    <Cell key={i} fill={`hsl(${244 - i * 18}, 80%, 60%)`} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>

                            <div className="chart-card">
                                <div className="chart-title">Health Overview (Radar)</div>
                                <ResponsiveContainer width="100%" height={230}>
                                    <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={80}>
                                        <PolarGrid stroke="#e2e8f0" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
                                        <PolarRadiusAxis tick={false} axisLine={false} />
                                        <Radar name="Tasks" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.18} />
                                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Row 3: Effort chart */}
                        {effortData.length > 0 && (
                            <div className="chart-card" style={{ marginBottom: 24 }}>
                                <div className="chart-title">Estimated Effort by Project (hours)</div>
                                <ResponsiveContainer width="100%" height={200}>
                                    <AreaChart data={effortData}>
                                        <defs>
                                            <linearGradient id="effortGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e2e8f0' }} />
                                        <Area type="monotone" dataKey="effort" stroke="#6366f1" strokeWidth={2.5} fill="url(#effortGrad)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    )
}
