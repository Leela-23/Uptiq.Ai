import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEMO_USER = {
    user_id: 'pm_001',
    name: 'Arjun Mehta',
    role: 'Project Manager',
    company: 'TaskSphere Demo Team',
    avatar: 'AM',
}

const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,

            login: (provider) => {
                // Demo auth — instantly log in with predefined user
                set({
                    user: { ...DEMO_USER, loginProvider: provider },
                    isAuthenticated: true,
                })
            },

            logout: () => {
                set({ user: null, isAuthenticated: false })
            },
        }),
        {
            name: 'tasksphere-auth',
            version: 1,
        }
    )
)

export default useAuthStore
