// Date helpers
export const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export const formatDateTime = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export const getDaysLeft = (deadline) => {
    if (!deadline) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const d = new Date(deadline)
    return Math.ceil((d - today) / (1000 * 60 * 60 * 24))
}

export const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'Completed') return false
    return new Date(dueDate) < new Date()
}

export const todayISO = () => new Date().toISOString().split('T')[0]

// Badge class helpers
export const getPriorityClass = (priority) => {
    switch (priority) {
        case 'High': return 'badge-high'
        case 'Medium': return 'badge-medium'
        case 'Low': return 'badge-low'
        default: return 'badge-medium'
    }
}

export const getStatusClass = (status) => {
    switch (status) {
        case 'Planning': return 'badge-planning'
        case 'In Progress': return 'badge-inprogress'
        case 'Completed': return 'badge-completed'
        case 'Not Started': return 'badge-notstarted'
        case 'Blocked': return 'badge-blocked'
        default: return 'badge-notstarted'
    }
}

export const getRiskClass = (riskLevel) => {
    switch (riskLevel) {
        case 'High': return 'badge-risk-high'
        case 'Medium': return 'badge-risk-medium'
        case 'Low': return 'badge-risk-low'
        default: return 'badge-risk-medium'
    }
}

export const getRiskColor = (score) => {
    if (score >= 70) return '#ef4444'
    if (score >= 40) return '#f59e0b'
    return '#10b981'
}

export const getProjectCardColor = (priority) => {
    switch (priority) {
        case 'High': return 'linear-gradient(135deg, #ef4444, #dc2626)'
        case 'Medium': return 'linear-gradient(135deg, #f59e0b, #d97706)'
        case 'Low': return 'linear-gradient(135deg, #10b981, #059669)'
        default: return 'linear-gradient(135deg, #6366f1, #8b5cf6)'
    }
}

// Status distribution for charts
export const getStatusDistribution = (tasks) => {
    const counts = { 'Not Started': 0, 'In Progress': 0, 'Completed': 0, 'Blocked': 0 }
    tasks.forEach((t) => { if (counts[t.status] !== undefined) counts[t.status]++ })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
}

export const getPriorityDistribution = (tasks) => {
    const counts = { Low: 0, Medium: 0, High: 0 }
    tasks.forEach((t) => { if (counts[t.priority] !== undefined) counts[t.priority]++ })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
}
