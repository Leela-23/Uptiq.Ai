import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'
import './glow.css'


ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: 'rgba(255,255,255,0.92)',
                        backdropFilter: 'blur(16px)',
                        color: '#0f172a',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.95)',
                        boxShadow: '0 8px 32px rgba(99,102,241,0.12), 0 2px 8px rgba(0,0,0,0.06)',
                        fontSize: '13.5px',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: '500',
                    },
                    success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
                    error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                }}
            />
        </BrowserRouter>
    </React.StrictMode>,
)
