import { useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import useAppStore from '../../store/useAppStore'
import { todayISO } from '../../utils/helpers'

const INITIAL = {
    title: '',
    description: '',
    start_date: todayISO(),
    deadline: '',
    priority: 'Medium',
    status: 'Planning',
}

export default function ProjectModal({ project, onClose }) {
    const addProject = useAppStore((s) => s.addProject)
    const updateProject = useAppStore((s) => s.updateProject)
    const isEdit = !!project

    const [form, setForm] = useState(
        isEdit
            ? {
                title: project.title,
                description: project.description,
                start_date: project.start_date,
                deadline: project.deadline,
                priority: project.priority,
                status: project.status,
            }
            : INITIAL
    )
    const [loading, setLoading] = useState(false)

    const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.title.trim()) return toast.error('Project title is required')
        if (!form.deadline) return toast.error('Deadline is required')

        setLoading(true)
        try {
            if (isEdit) {
                updateProject(project.id, form)
                toast.success('Project updated!')
            } else {
                addProject(form)
                toast.success('Project created!')
            }
            onClose()
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-header">
                    <span className="modal-title">{isEdit ? 'Edit Project' : 'New Project'}</span>
                    <button className="modal-close" onClick={onClose}><X size={14} /></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Project Title *</label>
                            <input
                                className="form-input"
                                placeholder="e.g. Website Redesign Q1"
                                value={form.title}
                                onChange={(e) => set('title', e.target.value)}
                                autoFocus
                                id="project-title-input"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-textarea"
                                placeholder="What is this project about?"
                                value={form.description}
                                onChange={(e) => set('description', e.target.value)}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Start Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={form.start_date}
                                    onChange={(e) => set('start_date', e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Deadline *</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={form.deadline}
                                    onChange={(e) => set('deadline', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select
                                    className="form-select"
                                    value={form.priority}
                                    onChange={(e) => set('priority', e.target.value)}
                                >
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Status</label>
                                <select
                                    className="form-select"
                                    value={form.status}
                                    onChange={(e) => set('status', e.target.value)}
                                >
                                    <option>Planning</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading} id="save-project-btn">
                            {loading ? <span className="spinner" /> : null}
                            {isEdit ? 'Save Changes' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
