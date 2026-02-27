import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Chrome, Github, Eye, EyeOff, Shield, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../store/useAuthStore'

// SVG icons for Google and GitHub (inline)
const GoogleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
)

const GitHubIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
)

export default function LoginPage() {
    const navigate = useNavigate()
    const login = useAuthStore((s) => s.login)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(null)

    const handleSocialLogin = async (provider) => {
        setLoading(provider)
        // Simulate brief auth delay for realism
        await new Promise((r) => setTimeout(r, 900))
        login(provider)
        toast.success(`Signed in with ${provider}`)
        navigate('/dashboard', { replace: true })
        setLoading(null)
    }

    const handleEmailLogin = async (e) => {
        e.preventDefault()
        if (!email || !password) return toast.error('Please fill in all fields')
        setLoading('email')
        await new Promise((r) => setTimeout(r, 800))
        login('Email')
        toast.success('Signed in successfully!')
        navigate('/dashboard', { replace: true })
        setLoading(null)
    }

    return (
        <div className="login-page">
            {/* Background decorations */}
            <div className="login-bg-blob login-bg-blob-1" />
            <div className="login-bg-blob login-bg-blob-2" />

            {/* Logo */}
            <div className="login-logo">
                <div className="landing-logo-icon">
                    <Zap size={18} color="white" />
                </div>
                <span style={{
                    fontSize: 20, fontWeight: 800,
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
                }}>
                    TaskSphere
                </span>
            </div>

            {/* Card */}
            <div className="login-card">
                {/* Header */}
                <div className="login-card-header">
                    <div className="login-shield-icon">
                        <Shield size={20} color="#6366f1" />
                    </div>
                    <h1 className="login-title">Welcome back</h1>
                    <p className="login-subtitle">Manage Projects Smarter with AI</p>
                </div>

                {/* Social login buttons */}
                <div className="social-btn-group">
                    <button
                        className="social-btn"
                        onClick={() => handleSocialLogin('Google')}
                        disabled={!!loading}
                        id="login-google-btn"
                    >
                        {loading === 'Google' ? (
                            <span className="spinner spinner-dark" />
                        ) : (
                            <GoogleIcon />
                        )}
                        {loading === 'Google' ? 'Signing in…' : 'Continue with Google'}
                    </button>

                    <button
                        className="social-btn social-btn-github"
                        onClick={() => handleSocialLogin('GitHub')}
                        disabled={!!loading}
                        id="login-github-btn"
                    >
                        {loading === 'GitHub' ? (
                            <span className="spinner" />
                        ) : (
                            <GitHubIcon />
                        )}
                        {loading === 'GitHub' ? 'Signing in…' : 'Continue with GitHub'}
                    </button>
                </div>

                {/* Divider */}
                <div className="login-divider">
                    <div className="login-divider-line" />
                    <span className="login-divider-text">or sign in with email</span>
                    <div className="login-divider-line" />
                </div>

                {/* Email form */}
                <form onSubmit={handleEmailLogin} className="login-form">
                    <div className="form-group">
                        <label className="form-label">Email address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="arjun@tasksphere.ai"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            id="login-email-input"
                        />
                    </div>

                    <div className="form-group">
                        <div className="flex items-center justify-between mb-1">
                            <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                            <span style={{ fontSize: 12, color: '#6366f1', cursor: 'pointer', fontWeight: 600 }}>
                                Forgot password?
                            </span>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="form-input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{ paddingRight: 40 }}
                                id="login-password-input"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                                    display: 'flex', alignItems: 'center',
                                }}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', padding: '11px 20px', fontSize: 14 }}
                        disabled={!!loading}
                        id="login-submit-btn"
                    >
                        {loading === 'email' ? <span className="spinner" /> : <ArrowRight size={15} />}
                        {loading === 'email' ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                {/* Demo notice */}
                <div className="login-demo-notice">
                    <div className="login-demo-dot" />
                    <span>
                        <strong>Demo mode</strong> — any login instantly authenticates as{' '}
                        <strong>Arjun Mehta</strong>, Project Manager
                    </span>
                </div>
            </div>
        </div>
    )
}
