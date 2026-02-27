import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    ArrowLeft, Plus, Pencil, Trash2, Calendar,
    Flag, TrendingUp, MoreHorizontal
} from 'lucide-react'
import toast from 'react-hot-toast'
import useAppStore from '../store/useAppStore'
import ProjectModal from '../components/projects/ProjectModal'
import TaskModal from '../components/tasks/TaskModal'
import AIInsightsPanel from '../components/ai/AIInsightsPanel'
import {
    formatDate, getPriorityClass, getStatusClass, isOverdue, todayISO
} from '../utils/helpers'

const TASK_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Blocked']
const TASK_PRIORITIES = ['Low', 'Medium', 'High']

export default function ProjectDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const getProject = useAppStore((s) => s.getProject)
    const getProjectTasks = useAppStore((s) => s.getProjectTasks)
    const updateTask = useAppStore((s) => s.updateTask)
    const deleteTask = useAppStore((s) => s.deleteTask)

    const project = getProject(id)
    const tasks = getProjectTasks(id)

    const [projectModalOpen, setProjectModalOpen] = useState(false)
    const [taskModalOpen, setTaskModalOpen] = useState(false)
    const [editingTask, setEditingTask] = useState(null)

    if (!project) {
        return (
            <div className="page-content" style={{ paddingTop: 32 }}>
                <div className="empty-state">
                    <h3>Project not found</h3>
                    <p>This project may have been deleted.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/projects')}>
                        <ArrowLeft size={15} /> Back to Projects
                    </button>
                </div>
            </div>
        )
    }

    const handleDeleteTask = (taskId) => {
        if (window.confirm('Delete this task?')) {
            deleteTask(taskId)
            toast.success('Task deleted')
        }
    }

    const handleEditTask = (task) => {
        setEditingTask(task)
        setTaskModalOpen(true)
    }

    const handleStatusChange = (taskId, newStatus) => {
        updateTask(taskId, { status: newStatus })
        toast.success(`Status updated to ${newStatus}`)
    }

    const handlePriorityChange = (taskId, newPriority) => {
        updateTask(taskId, { priority: newPriority })
        toast.success(`Priority updated to ${newPriority}`)
    }

    const openCreateTask = () => {
        setEditingTask(null)
        setTaskModalOpen(true)
    }

    const completedCount = tasks.filter((t) => t.status === 'Completed').length
    const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

    return (
        <>
            <div className="page-header">
                <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => navigate('/projects')}
                    style={{ marginBottom: 10, paddingLeft: 4 }}
                >
                    <ArrowLeft size={14} /> Projects
                </button>
                <div className="flex items-center gap-3">
                    <h1 className="page-title" style={{ flex: 1 }}>{project.title}</h1>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setProjectModalOpen(true)}
                        id="edit-project-btn"
                    >
                        <Pencil size={13} /> Edit Project
                    </button>
                </div>
            </div>

            <div className="page-content">
                {/* Project Header Card */}
                <div className="project-header-card">
                    <div className="project-header-top">
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.6 }}>
                                {project.description || 'No description provided.'}
                            </p>
                            <div className="project-meta">
                                <div className="project-meta-item">
                                    <Calendar size={13} />
                                    Start: {formatDate(project.start_date)}
                                </div>
                                <div className="project-meta-item">
                                    <Flag size={13} />
                                    Deadline: {formatDate(project.deadline)}
                                </div>
                                <span className={`badge ${getPriorityClass(project.priority)}`}>
                                    {project.priority} Priority
                                </span>
                                <span className={`badge ${getStatusClass(project.status)}`}>
                                    {project.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: 14 }}>
                        <div className="flex items-center justify-between mb-1">
                            <span style={{ fontSize: 11.5, color: '#94a3b8', fontWeight: 600 }}>
                                TASK COMPLETION
                            </span>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1' }}>
                                {completedCount}/{tasks.length} tasks — {progress}%
                            </span>
                        </div>
                        <div className="progress-bar" style={{ height: 6 }}>
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${progress}%`,
                                    background: 'linear-gradient(90deg, #6366f1, #10b981)',
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Split Layout */}
                <div className="project-detail-layout">
                    {/* Tasks Section */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Tasks</h2>
                                <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 2 }}>
                                    {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                                </p>
                            </div>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={openCreateTask}
                                id="add-task-btn"
                            >
                                <Plus size={14} /> Add Task
                            </button>
                        </div>

                        {tasks.length === 0 ? (
                            <div className="card card-padded empty-state" style={{ padding: '48px 24px' }}>
                                <div className="empty-state-icon">
                                    <TrendingUp size={24} color="#94a3b8" />
                                </div>
                                <h3>No tasks yet</h3>
                                <p>Add tasks to start tracking progress on this project.</p>
                                <button className="btn btn-primary btn-sm" onClick={openCreateTask}>
                                    <Plus size={14} /> Add First Task
                                </button>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Task</th>
                                            <th>Due Date</th>
                                            <th>Priority</th>
                                            <th>Status</th>
                                            <th>Effort</th>
                                            <th style={{ width: 80 }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tasks.map((task) => {
                                            const overdue = isOverdue(task.due_date, task.status)
                                            return (
                                                <tr key={task.id} id={`task-row-${task.id}`}>
                                                    <td>
                                                        <div>
                                                            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{task.title}</div>
                                                            {task.description && (
                                                                <div
                                                                    style={{
                                                                        fontSize: 11.5,
                                                                        color: '#94a3b8',
                                                                        marginTop: 2,
                                                                        whiteSpace: 'nowrap',
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        maxWidth: 240,
                                                                    }}
                                                                >
                                                                    {task.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span
                                                            style={{
                                                                fontSize: 12.5,
                                                                color: overdue ? '#ef4444' : '#64748b',
                                                                fontWeight: overdue ? 600 : 400,
                                                            }}
                                                        >
                                                            {formatDate(task.due_date)}
                                                            {overdue && ' ⚠'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <select
                                                            className="inline-select"
                                                            value={task.priority}
                                                            onChange={(e) => handlePriorityChange(task.id, e.target.value)}
                                                            style={{
                                                                color: task.priority === 'High' ? '#dc2626' : task.priority === 'Medium' ? '#d97706' : '#16a34a',
                                                            }}
                                                        >
                                                            {TASK_PRIORITIES.map((p) => (
                                                                <option key={p} value={p}>{p}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <select
                                                            className="inline-select"
                                                            value={task.status}
                                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                        >
                                                            {TASK_STATUSES.map((s) => (
                                                                <option key={s} value={s}>{s}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td style={{ fontSize: 13, color: '#64748b' }}>
                                                        {task.effort ? `${task.effort}h` : '—'}
                                                    </td>
                                                    <td>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                className="btn btn-ghost btn-icon btn-sm"
                                                                onClick={() => handleEditTask(task)}
                                                                title="Edit"
                                                            >
                                                                <Pencil size={13} />
                                                            </button>
                                                            <button
                                                                className="btn btn-danger btn-icon btn-sm"
                                                                onClick={() => handleDeleteTask(task.id)}
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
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

                    {/* AI Insights Panel */}
                    <AIInsightsPanel project={project} tasks={tasks} />
                </div>
            </div>

            {projectModalOpen && (
                <ProjectModal
                    project={project}
                    onClose={() => setProjectModalOpen(false)}
                />
            )}

            {taskModalOpen && (
                <TaskModal
                    task={editingTask}
                    projectId={id}
                    onClose={() => setTaskModalOpen(false)}
                />
            )}
        </>
    )
}
