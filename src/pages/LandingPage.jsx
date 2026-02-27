import { useNavigate } from 'react-router-dom'
import {
    Zap, BarChart3, Brain, Shield, CheckCircle, ArrowRight,
    Star, TrendingUp, Clock, Users
} from 'lucide-react'
import useAppStore from '../store/useAppStore'
import useAuthStore from '../store/useAuthStore'
import { formatDate, getPriorityClass, getStatusClass } from '../utils/helpers'

const features = [
    {
        icon: BarChart3,
        title: 'Real-time Analytics',
        desc: 'Live dashboard with overdue tracking, risk indicators, and status distribution.',
        color: '#6366f1',
        bg: '#eef2ff',
    },
    {
        icon: Brain,
        title: 'AI Risk Detection',
        desc: 'LLaMA 3.3 analyzes project data and surfaces risks before they escalate.',
        color: '#8b5cf6',
        bg: '#f5f3ff',
    },
    {
        icon: Shield,
        title: 'Executive Summaries',
        desc: 'One-click AI-generated weekly reports ready to share with stakeholders.',
        color: '#10b981',
        bg: '#f0fdf4',
    },
    {
        icon: CheckCircle,
        title: 'Full CRUD',
        desc: 'Complete project and task management with priorities, statuses and deadlines.',
        color: '#f59e0b',
        bg: '#fffbeb',
    },
]

export default function LandingPage() {
    const navigate = useNavigate()
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
    const projects = useAppStore((s) => s.projects)
    const tasks = useAppStore((s) => s.tasks)

    // Stats visible on home page (public snapshot)
    const completedProjects = projects.filter((p) => p.status === 'Completed').length
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length

    const handleCTA = () => {
        if (isAuthenticated) navigate('/dashboard')
        else navigate('/login')
    }

    return (
        <div className="landing">
            <div className="login-bg-blob login-bg-blob-1" style={{ top: -120, right: -80, width: 500, height: 500, opacity: 0.5 }} />
            <div className="login-bg-blob login-bg-blob-2" style={{ bottom: -80, left: -80, width: 400, height: 400, opacity: 0.4 }} />

            {/* Nav */}
            <nav className="landing-nav">
                <div className="landing-logo">
                    <div className="landing-logo-icon">
                        <Zap size={18} color="white" />
                    </div>
                    TaskSphere
                </div>
                <div className="flex items-center gap-2">
                    {isAuthenticated ? (
                        <button className="btn btn-primary btn-sm" onClick={() => navigate('/dashboard')}>
                            Go to Dashboard <ArrowRight size={13} />
                        </button>
                    ) : (
                        <>
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>
                                Sign In
                            </button>
                            <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
                                Get Started
                            </button>
                        </>
                    )}
                </div>
            </nav>

            {/* Hero */}
            <div className="hero">
                <div className="hero-eyebrow">
                    <Zap size={12} />
                    Powered by Groq · LLaMA 3.3 · 70B
                </div>

                <h1 className="hero-title">
                    Manage Projects<br />
                    <span className="gradient-text">Smarter with AI</span>
                </h1>

                <p className="hero-description">
                    TaskSphere combines intelligent project management with AI-driven risk analysis,
                    priority suggestions, and executive summaries — so your team ships faster and
                    stakeholders stay confident.
                </p>

                <div className="hero-cta">
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={handleCTA}
                        id="go-to-dashboard"
                    >
                        {isAuthenticated ? 'Go to Dashboard' : 'Start for Free'}
                        <ArrowRight size={16} />
                    </button>
                    <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
                        Sign In
                    </button>
                </div>

                {/* Live project stats (if data exists) */}
                {projects.length > 0 && (
                    <div className="home-stats-row">
                        <div className="home-stat">
                            <div className="home-stat-value">{projects.length}</div>
                            <div className="home-stat-label">Projects</div>
                        </div>
                        <div className="home-stat-divider" />
                        <div className="home-stat">
                            <div className="home-stat-value">{tasks.length}</div>
                            <div className="home-stat-label">Tasks</div>
                        </div>
                        <div className="home-stat-divider" />
                        <div className="home-stat">
                            <div className="home-stat-value">{completedTasks}</div>
                            <div className="home-stat-label">Completed</div>
                        </div>
                        <div className="home-stat-divider" />
                        <div className="home-stat">
                            <div className="home-stat-value">{completedProjects}</div>
                            <div className="home-stat-label">Done Projects</div>
                        </div>
                    </div>
                )}

                {/* Recent projects preview (public, last 3) */}
                {projects.length > 0 && (
                    <div className="home-projects-preview">
                        <div className="home-preview-header">
                            <TrendingUp size={14} color="#6366f1" />
                            <span>Recent Projects</span>
                        </div>
                        <div className="home-preview-list">
                            {projects.slice(0, 3).map((p) => {
                                const pTasks = tasks.filter((t) => t.project_id === p.id)
                                return (
                                    <div className="home-preview-item" key={p.id}>
                                        <div style={{ flex: 1, textAlign: 'left' }}>
                                            <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{p.title}</div>
                                            <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
                                                {pTasks.length} tasks · Due {formatDate(p.deadline)}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`badge ${getPriorityClass(p.priority)}`}>{p.priority}</span>
                                            <span className={`badge ${getStatusClass(p.status)}`}>{p.status}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        <button
                            className="btn btn-ghost btn-sm"
                            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                            onClick={handleCTA}
                        >
                            {isAuthenticated ? 'View All Projects' : 'Sign In to Manage'} <ArrowRight size={12} />
                        </button>
                    </div>
                )}

                {/* Features */}
                <div className="features-grid" style={{ marginTop: projects.length > 0 ? 24 : 0 }}>
                    {features.map((f, i) => (
                        <div className="feature-card" key={i}>
                            <div className="feature-icon" style={{ background: f.bg }}>
                                <f.icon size={20} color={f.color} />
                            </div>
                            <div className="feature-title">{f.title}</div>
                            <div className="feature-desc">{f.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
