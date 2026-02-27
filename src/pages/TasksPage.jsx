import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Search, Filter, CheckCircle2, Clock, AlertTriangle,
    XCircle, ArrowRight, Calendar, FolderKanban
} from 'lucide-react'
import useAppStore from '../store/useAppStore'
import { formatDate, getPriorityClass, getStatusClass, isOverdue } from '../utils/helpers'

const STATUSES = ['Not Started', 'In Progress', 'Completed', 'Blocked']
const PRIORITIES = ['Low', 'Medium', 'High']

const statusIcons = {
    'Not Started': <Clock size={14} color="#94a3b8" />,
    'In Progress': <ArrowRight size={14} color="#8b5cf6" />,
    'Completed': <CheckCircle2 size={14} color="#10b981" />,
    'Blocked': <XCircle size={14} color="#ef4444" />,
}

export default function TasksPage() {
    const navigate = useNavigate()
    const tasks = useAppStore((s) => s.tasks)
    const projects = useAppStore((s) => s.projects)
    const updateTask = useAppStore((s) => s.updateTask)
    const deleteTask = useAppStore((s) => s.deleteTask)
    const getOverdueTasks = useAppStore((s) => s.getOverdueTasks)

    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [filterPriority, setFilterPriority] = useState('')
    const [filterProject, setFilterProject] = useState('')

    const overdue = useMemo(() => getOverdueTasks(), [tasks])

    const filtered = useMemo(() => tasks.filter((t) => {
        const matchSearch = t.title.toLowerCase().includes(search.toLowerCase())
        const matchStatus = filterStatus ? t.status === filterStatus : true
        const matchPriority = filterPriority ? t.priority === filterPriority : true
        const matchProject = filterProject ? t.project_id === filterProject : true
        return matchSearch && matchStatus && matchPriority && matchProject
    }), [tasks, search, filterStatus, filterPriority, filterProject])

    const getProjectName = (projectId) =>
        projects.find((p) => p.id === projectId)?.title || 'Unknown Project'

    // Group counts
    const counts = {
        all: tasks.length,
        'Not Started': tasks.filter((t) => t.status === 'Not Started').length,
        'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
        'Completed': tasks.filter((t) => t.status === 'Completed').length,
        'Blocked': tasks.filter((t) => t.status === 'Blocked').length,
        overdue: overdue.length,
    }

    const quickFilters = [
        { label: 'All Tasks', value: '', count: counts.all, color: '#6366f1' },
        { label: 'In Progress', value: 'In Progress', count: counts['In Progress'], color: '#8b5cf6' },
        { label: 'Not Started', value: 'Not Started', count: counts['Not Started'], color: '#94a3b8' },
        { label: 'Completed', value: 'Completed', count: counts['Completed'], color: '#10b981' },
        { label: 'Blocked', value: 'Blocked', count: counts['Blocked'], color: '#ef4444' },
    ]

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">All Tasks</h1>
                <p className="page-subtitle">
                    {tasks.length} task{tasks.length !== 1 ? 's' : ''} across {projects.length} project{projects.length !== 1 ? 's' : ''}
                    {overdue.length > 0 && (
                        <span style={{ color: '#ef4444', fontWeight: 600, marginLeft: 8 }}>
                            · {overdue.length} overdue
                        </span>
                    )}
                </p>
            </div>

            <div className="page-content">
                {/* Quick filter chips */}
                <div className="quick-filters">
                    {quickFilters.map((f) => (
                        <button
                            key={f.label}
                            className={`quick-filter-chip${filterStatus === f.value ? ' active' : ''}`}
                            style={filterStatus === f.value ? { '--chip-color': f.color } : {}}
                            onClick={() => setFilterStatus(f.value)}
                        >
                            <span className="chip-label">{f.label}</span>
                            <span className="chip-count" style={{ background: filterStatus === f.value ? f.color : '#e2e8f0', color: filterStatus === f.value ? 'white' : '#64748b' }}>
                                {f.count}
                            </span>
                        </button>
                    ))}
                    {overdue.length > 0 && (
                        <button
                            className="quick-filter-chip overdue-chip"
                            onClick={() => { setFilterStatus(''); navigate('/dashboard') }}
                        >
                            <AlertTriangle size={12} color="#ef4444" />
                            <span className="chip-label" style={{ color: '#ef4444' }}>Overdue</span>
                            <span className="chip-count" style={{ background: '#fef2f2', color: '#ef4444' }}>{overdue.length}</span>
                        </button>
                    )}
                </div>

                {/* Toolbar */}
                <div className="toolbar">
                    <div className="toolbar-left">
                        <div className="search-input-wrapper">
                            <Search size={15} />
                            <input
                                className="search-input"
                                placeholder="Search tasks…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <select className="filter-select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                            <option value="">All Priority</option>
                            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                        </select>
                        <select className="filter-select" value={filterProject} onChange={(e) => setFilterProject(e.target.value)}>
                            <option value="">All Projects</option>
                            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                    </div>
                    <div className="toolbar-right" style={{ fontSize: 12.5, color: '#94a3b8', fontWeight: 500 }}>
                        {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                    </div>
                </div>

                {/* Tasks Table */}
                {filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><CheckCircle2 size={28} color="#94a3b8" /></div>
                        <h3>No tasks found</h3>
                        <p>Try different filters, or go to a project to add tasks.</p>
                        <button className="btn btn-primary" onClick={() => navigate('/projects')}>
                            <FolderKanban size={14} /> Go to Projects
                        </button>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Status</th>
                                    <th>Task Title</th>
                                    <th>Project</th>
                                    <th>Due Date</th>
                                    <th>Priority</th>
                                    <th>Effort</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((task) => {
                                    const overduetask = isOverdue(task.due_date, task.status)
                                    return (
                                        <tr
                                            key={task.id}
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => navigate(`/projects/${task.project_id}`)}
                                        >
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    {statusIcons[task.status]}
                                                    <select
                                                        className="inline-select"
                                                        value={task.status}
                                                        onClick={(e) => e.stopPropagation()}
                                                        onChange={(e) => { e.stopPropagation(); updateTask(task.id, { status: e.target.value }) }}
                                                    >
                                                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{task.title}</div>
                                                {task.description && (
                                                    <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {task.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <span
                                                    className="task-project-tag"
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/projects/${task.project_id}`) }}
                                                >
                                                    <FolderKanban size={11} />
                                                    {getProjectName(task.project_id)}
                                                </span>
                                            </td>
                                            <td>
                                                <span style={{ fontSize: 13, color: overduetask ? '#ef4444' : '#64748b', fontWeight: overduetask ? 700 : 400 }}>
                                                    {formatDate(task.due_date)}
                                                    {overduetask && ' ⚠'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${getPriorityClass(task.priority)}`}>{task.priority}</span>
                                            </td>
                                            <td style={{ color: '#64748b', fontSize: 13 }}>
                                                {task.effort ? `${task.effort}h` : '—'}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    )
}
