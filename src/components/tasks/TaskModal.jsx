import { useState } from 'react'
import { X, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import useAppStore from '../../store/useAppStore'
import { suggestTaskPriority } from '../../services/aiService'
import { todayISO } from '../../utils/helpers'

const INITIAL = {
    title: '',
    description: '',
    due_date: '',
    priority: 'Medium',
    status: 'Not Started',
    effort: '',
}

export default function TaskModal({ task, projectId, onClose }) {
    const addTask = useAppStore((s) => s.addTask)
    const updateTask = useAppStore((s) => s.updateTask)
    const isEdit = !!task

    const [form, setForm] = useState(
        isEdit
            ? {
                title: task.title,
                description: task.description || '',
                due_date: task.due_date || '',
                priority: task.priority,
                status: task.status,
                effort: task.effort || '',
            }
            : INITIAL
    )
    const [loading, setLoading] = useState(false)
    const [aiLoading, setAiLoading] = useState(false)
    const [aiUsed, setAiUsed] = useState(false)

    const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))

    const handleAiSuggest = async () => {
        if (!form.title.trim()) return toast.error('Enter a task title first')
        if (!form.due_date) return toast.error('Enter a due date for AI suggestion')

        setAiLoading(true)
        try {
            const result = await suggestTaskPriority(form.title, form.due_date)
            setForm((f) => ({
                ...f,
                priority: result.suggested_priority || f.priority,
                description: result.generated_description || f.description,
            }))
            setAiUsed(true)
            toast.success('AI suggestion applied!')
        } catch (err) {
            toast.error(err.message || 'AI suggestion failed')
        } finally {
            setAiLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.title.trim()) return toast.error('Task title is required')

        setLoading(true)
        try {
            const payload = {
                ...form,
                effort: form.effort ? Number(form.effort) : null,
                project_id: projectId,
            }
            if (isEdit) {
                updateTask(task.id, payload)
                toast.success('Task updated!')
            } else {
                addTask(payload)
                toast.success('Task created!')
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
                    <span className="modal-title">{isEdit ? 'Edit Task' : 'New Task'}</span>
                    <button className="modal-close" onClick={onClose}><X size={14} /></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Task Title *</label>
                            <input
                                className="form-input"
                                placeholder="e.g. Design landing page mockup"
                                value={form.title}
                                onChange={(e) => set('title', e.target.value)}
                                autoFocus
                                id="task-title-input"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Due Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={form.due_date}
                                    onChange={(e) => set('due_date', e.target.value)}
                                />
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                                <button
                                    type="button"
                                    className="btn btn-ai"
                                    onClick={handleAiSuggest}
                                    disabled={aiLoading}
                                    style={{ width: '100%', justifyContent: 'center', marginBottom: 0 }}
                                    id="ai-suggest-btn"
                                >
                                    {aiLoading ? (
                                        <span className="spinner" />
                                    ) : (
                                        <Sparkles size={14} />
                                    )}
                                    {aiLoading ? 'Analyzing…' : 'AI Suggest'}
                                </button>
                            </div>
                        </div>

                        {aiUsed && (
                            <div
                                style={{
                                    background: '#eef2ff',
                                    border: '1px solid rgba(99,102,241,0.3)',
                                    borderRadius: 8,
                                    padding: '8px 12px',
                                    fontSize: 12,
                                    color: '#6366f1',
                                    fontWeight: 600,
                                    marginBottom: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                }}
                            >
                                <Sparkles size={12} /> AI suggestion applied — priority and description auto-filled
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-textarea"
                                placeholder="Task details and acceptance criteria…"
                                value={form.description}
                                onChange={(e) => set('description', e.target.value)}
                                style={{ minHeight: 90 }}
                            />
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
                                    <option>Not Started</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                    <option>Blocked</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Estimated Effort (hours, optional)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="e.g. 4"
                                min="0"
                                step="0.5"
                                value={form.effort}
                                onChange={(e) => set('effort', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading} id="save-task-btn">
                            {loading ? <span className="spinner" /> : null}
                            {isEdit ? 'Save Changes' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
