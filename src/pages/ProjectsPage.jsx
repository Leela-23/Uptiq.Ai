import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, FolderKanban, ArrowRight, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import useAppStore from '../store/useAppStore'
import ProjectModal from '../components/projects/ProjectModal'
import { formatDate, getPriorityClass, getStatusClass, getProjectCardColor } from '../utils/helpers'

export default function ProjectsPage() {
    const navigate = useNavigate()
    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)
    const deleteProject = useAppStore((s) => s.deleteProject)

    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [filterPriority, setFilterPriority] = useState('')
    const [modalOpen, setModalOpen] = useState(false)
    const [editingProject, setEditingProject] = useState(null)

    const filtered = projects.filter((p) => {
        const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
        const matchStatus = filterStatus ? p.status === filterStatus : true
        const matchPriority = filterPriority ? p.priority === filterPriority : true
        return matchSearch && matchStatus && matchPriority
    })

    const handleDelete = (e, id) => {
        e.stopPropagation()
        if (window.confirm('Delete this project and all its tasks?')) {
            deleteProject(id)
            toast.success('Project deleted')
        }
    }

    const handleEdit = (e, project) => {
        e.stopPropagation()
        setEditingProject(project)
        setModalOpen(true)
    }

    const openCreate = () => {
        setEditingProject(null)
        setModalOpen(true)
    }

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Projects</h1>
                <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
            </div>

            <div className="page-content">
                <div className="toolbar">
                    <div className="toolbar-left">
                        <div className="search-input-wrapper">
                            <Search size={15} />
                            <input
                                className="search-input"
                                placeholder="Search projects…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <select
                            className="filter-select"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="">All Status</option>
                            <option>Planning</option>
                            <option>In Progress</option>
                            <option>Completed</option>
                        </select>
                        <select
                            className="filter-select"
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value)}
                        >
                            <option value="">All Priority</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>
                    <div className="toolbar-right">
                        <button className="btn btn-primary" onClick={openCreate} id="create-project-btn">
                            <Plus size={15} /> New Project
                        </button>
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <FolderKanban size={28} color="#94a3b8" />
                        </div>
                        <h3>No projects found</h3>
                        <p>
                            {projects.length === 0
                                ? 'Create your first project to get started with TaskSphere.'
                                : 'Try adjusting your search or filters.'}
                        </p>
                        {projects.length === 0 && (
                            <button className="btn btn-primary" onClick={openCreate}>
                                <Plus size={15} /> Create Project
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="projects-grid">
                        {filtered.map((p) => {
                            const projectTasks = tasks.filter((t) => t.project_id === p.id)
                            const completedCount = projectTasks.filter((t) => t.status === 'Completed').length
                            const progress = projectTasks.length > 0
                                ? Math.round((completedCount / projectTasks.length) * 100)
                                : 0

                            return (
                                <div
                                    key={p.id}
                                    className="project-card"
                                    style={{ '--card-color': getProjectCardColor(p.priority) }}
                                    onClick={() => navigate(`/projects/${p.id}`)}
                                    id={`project-card-${p.id}`}
                                >
                                    <div className="project-card-meta" style={{ marginBottom: 8 }}>
                                        <span className={`badge ${getStatusClass(p.status)}`}>{p.status}</span>
                                        <div className="project-card-actions">
                                            <button
                                                className="btn btn-ghost btn-icon btn-sm"
                                                onClick={(e) => handleEdit(e, p)}
                                                title="Edit"
                                            >
                                                <Pencil size={13} />
                                            </button>
                                            <button
                                                className="btn btn-danger btn-icon btn-sm"
                                                onClick={(e) => handleDelete(e, p.id)}
                                                title="Delete"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="project-card-title">{p.title}</div>
                                    <div className="project-card-desc">{p.description || 'No description'}</div>

                                    <div style={{ marginBottom: 12 }}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>
                                                PROGRESS
                                            </span>
                                            <span style={{ fontSize: 11, fontWeight: 700, color: '#6366f1' }}>
                                                {progress}%
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${progress}%`,
                                                    background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="project-card-footer">
                                        <div className="flex items-center gap-2">
                                            <span className={`badge ${getPriorityClass(p.priority)}`}>{p.priority}</span>
                                            <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                                                {formatDate(p.deadline)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1" style={{ fontSize: 12, color: '#6366f1', fontWeight: 600 }}>
                                            {projectTasks.length} tasks
                                            <ArrowRight size={12} />
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {modalOpen && (
                <ProjectModal
                    project={editingProject}
                    onClose={() => setModalOpen(false)}
                />
            )}
        </>
    )
}
