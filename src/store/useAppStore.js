import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { generateSeedData } from '../data/seedData.js'

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

const useAppStore = create(
    persist(
        (set, get) => ({
            projects: [],
            tasks: [],

            // Called internally after rehydration to seed data if empty
            _injectSeedData: (projects, tasks) => set({ projects, tasks }),

            // ── Project CRUD ──────────────────────────────────
            addProject: (data) => {
                const project = {
                    id: generateId(),
                    title: data.title,
                    description: data.description || '',
                    start_date: data.start_date,
                    deadline: data.deadline,
                    priority: data.priority || 'Medium',
                    status: data.status || 'Planning',
                    created_at: new Date().toISOString(),
                }
                set((s) => ({ projects: [project, ...s.projects] }))
                return project
            },

            updateProject: (id, data) => {
                set((s) => ({
                    projects: s.projects.map((p) =>
                        p.id === id ? { ...p, ...data } : p
                    ),
                }))
            },

            deleteProject: (id) => {
                set((s) => ({
                    projects: s.projects.filter((p) => p.id !== id),
                    tasks: s.tasks.filter((t) => t.project_id !== id),
                }))
            },

            getProject: (id) => get().projects.find((p) => p.id === id),

            // ── Task CRUD ─────────────────────────────────────
            addTask: (data) => {
                const task = {
                    id: generateId(),
                    project_id: data.project_id,
                    title: data.title,
                    description: data.description || '',
                    due_date: data.due_date,
                    priority: data.priority || 'Medium',
                    status: data.status || 'Not Started',
                    effort: data.effort || null,
                    created_at: new Date().toISOString(),
                }
                set((s) => ({ tasks: [task, ...s.tasks] }))
                return task
            },

            updateTask: (id, data) => {
                set((s) => ({
                    tasks: s.tasks.map((t) =>
                        t.id === id ? { ...t, ...data } : t
                    ),
                }))
            },

            deleteTask: (id) => {
                set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }))
            },

            // ── Selectors ──────────────────────────────────────
            getProjectTasks: (projectId) =>
                get().tasks.filter((t) => t.project_id === projectId),

            getOverdueTasks: () => {
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                return get().tasks.filter((t) => {
                    if (!t.due_date) return false
                    if (t.status === 'Completed') return false
                    return new Date(t.due_date) < today
                })
            },

            getTasksDueThisWeek: () => {
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const weekEnd = new Date(today)
                weekEnd.setDate(weekEnd.getDate() + 7)
                return get().tasks.filter((t) => {
                    if (!t.due_date) return false
                    if (t.status === 'Completed') return false
                    const d = new Date(t.due_date)
                    return d >= today && d <= weekEnd
                })
            },

            getProjectsAtRisk: () => {
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                return get().projects.filter((p) => {
                    if (p.status === 'Completed') return false
                    const deadline = new Date(p.deadline)
                    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24))
                    const projectTasks = get().tasks.filter((t) => t.project_id === p.id)
                    const overdue = projectTasks.filter((t) => {
                        if (!t.due_date || t.status === 'Completed') return false
                        return new Date(t.due_date) < today
                    })
                    const blocked = projectTasks.filter((t) => t.status === 'Blocked')
                    return daysLeft < 7 || overdue.length > 0 || blocked.length > 0
                })
            },
        }),
        {
            name: 'tasksphere-storage',
            version: 1,
            // ✅ This fires AFTER Zustand reads from localStorage.
            // If the store is empty, inject seed data directly into memory.
            onRehydrateStorage: () => (state) => {
                if (!state) return
                if (state.projects && state.projects.length === 0) {
                    const { projects, tasks } = generateSeedData()
                    // Use setTimeout(0) to let Zustand finish its own hydration cycle first
                    setTimeout(() => {
                        state._injectSeedData(projects, tasks)
                        console.info(`[TaskSphere] 🌱 Auto-seeded ${projects.length} projects, ${tasks.length} tasks`)
                    }, 0)
                }
            },
        }
    )
)

export default useAppStore
