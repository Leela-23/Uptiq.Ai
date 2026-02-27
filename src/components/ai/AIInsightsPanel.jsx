import { useState } from 'react'
import { Brain, Sparkles, AlertCircle, X, CheckCircle2, Clock, TrendingUp, Target } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyzeProjectRisk, generateWeeklySummary } from '../../services/aiService'
import { getRiskColor, getRiskClass } from '../../utils/helpers'

function WeeklySummaryModal({ summary, onClose }) {
    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal modal-lg">
                <div className="modal-header">
                    <div className="flex items-center gap-2">
                        <div style={{ width: 28, height: 28, background: '#eef2ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Sparkles size={14} color="#6366f1" />
                        </div>
                        <span className="modal-title">Weekly Executive Summary</span>
                    </div>
                    <button className="modal-close" onClick={onClose}><X size={14} /></button>
                </div>

                <div className="modal-body">
                    {/* Progress Overview */}
                    <div className="summary-section">
                        <div className="summary-section-title">
                            <TrendingUp size={13} color="#6366f1" /> Progress Overview
                        </div>
                        <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.7 }}>{summary.progress_overview}</p>
                    </div>

                    <div className="divider" />

                    {/* Key Achievements */}
                    <div className="summary-section">
                        <div className="summary-section-title">
                            <CheckCircle2 size={13} color="#10b981" /> Key Achievements
                        </div>
                        <ul className="summary-list">
                            {(summary.key_achievements || []).map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="divider" />

                    {/* Delays */}
                    {(summary.delays || []).length > 0 && (
                        <>
                            <div className="summary-section">
                                <div className="summary-section-title">
                                    <Clock size={13} color="#ef4444" /> Delays & Blockers
                                </div>
                                <ul className="summary-list">
                                    {summary.delays.map((item, i) => (
                                        <li key={i}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="divider" />
                        </>
                    )}

                    {/* Next Focus Areas */}
                    <div className="summary-section">
                        <div className="summary-section-title">
                            <Target size={13} color="#f59e0b" /> Next Focus Areas
                        </div>
                        <ul className="summary-list">
                            {(summary.next_focus_areas || []).map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="divider" />

                    {/* Executive Summary */}
                    <div className="summary-section">
                        <div className="summary-section-title">
                            <Brain size={13} color="#8b5cf6" /> Executive Summary
                        </div>
                        <div className="summary-executive">{summary.executive_summary}</div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            const text = `WEEKLY EXECUTIVE SUMMARY\n\nProgress Overview:\n${summary.progress_overview}\n\nKey Achievements:\n${(summary.key_achievements || []).map((a) => `• ${a}`).join('\n')}\n\nDelays:\n${(summary.delays || []).map((d) => `• ${d}`).join('\n') || 'None'}\n\nNext Focus Areas:\n${(summary.next_focus_areas || []).map((a) => `• ${a}`).join('\n')}\n\nExecutive Summary:\n${summary.executive_summary}`
                            navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'))
                        }}
                    >
                        Copy Summary
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function AIInsightsPanel({ project, tasks }) {
    const [riskData, setRiskData] = useState(null)
    const [riskLoading, setRiskLoading] = useState(false)
    const [summaryData, setSummaryData] = useState(null)
    const [summaryLoading, setSummaryLoading] = useState(false)

    const handleRiskAnalysis = async () => {
        setRiskLoading(true)
        setRiskData(null)
        try {
            const result = await analyzeProjectRisk(project, tasks)
            setRiskData(result)
            toast.success('Risk analysis complete')
        } catch (err) {
            toast.error(err.message || 'Risk analysis failed')
        } finally {
            setRiskLoading(false)
        }
    }

    const handleWeeklySummary = async () => {
        setSummaryLoading(true)
        try {
            const result = await generateWeeklySummary(project, tasks)
            setSummaryData(result)
        } catch (err) {
            toast.error(err.message || 'Summary generation failed')
        } finally {
            setSummaryLoading(false)
        }
    }

    const riskColor = riskData ? getRiskColor(riskData.risk_score) : '#6366f1'
    const riskClass = riskData ? getRiskClass(riskData.risk_level) : ''

    return (
        <>
            <div className="ai-panel">
                {/* Header */}
                <div className="ai-panel-header">
                    <Brain size={16} />
                    <h3>AI Insights</h3>
                </div>

                <div className="ai-panel-body">
                    {/* Analyze button */}
                    <button
                        className="btn btn-ai"
                        style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}
                        onClick={handleRiskAnalysis}
                        disabled={riskLoading}
                        id="analyze-risk-btn"
                    >
                        {riskLoading ? <span className="spinner" /> : <Brain size={14} />}
                        {riskLoading ? 'Analyzing Project…' : 'Analyze Project Risk'}
                    </button>

                    {/* Results */}
                    {!riskData && !riskLoading && (
                        <div className="ai-placeholder">
                            <div className="ai-placeholder-icon">
                                <Brain size={22} color="#6366f1" />
                            </div>
                            <p>
                                Click <strong>Analyze Project Risk</strong> to get AI-powered risk scoring,
                                bottleneck detection, and strategic recommendations.
                            </p>
                        </div>
                    )}

                    {riskLoading && (
                        <div className="ai-placeholder">
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                                <span className="spinner spinner-dark" style={{ width: 28, height: 28 }} />
                            </div>
                            <p style={{ fontSize: 12, color: '#94a3b8' }}>
                                Analyzing {tasks.length} tasks and project data…
                            </p>
                        </div>
                    )}

                    {riskData && !riskLoading && (
                        <>
                            {/* Risk Score */}
                            <div className="risk-score-display">
                                <div className="risk-score-number" style={{ color: riskColor }}>
                                    {riskData.risk_score}
                                </div>
                                <div className="risk-score-label">Risk Score / 100</div>
                            </div>

                            <div style={{ marginBottom: 12 }}>
                                <div className="progress-bar" style={{ height: 10 }}>
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${riskData.risk_score}%`,
                                            background: riskColor,
                                            transition: 'width 1s ease',
                                        }}
                                    />
                                </div>
                                <div style={{ textAlign: 'center', marginTop: 8 }}>
                                    <span className={`badge ${riskClass}`}>
                                        {riskData.risk_level} Risk
                                    </span>
                                </div>
                            </div>

                            {/* Identified Risks */}
                            {(riskData.identified_risks || []).length > 0 && (
                                <div className="ai-section">
                                    <div className="ai-section-title">Identified Risks</div>
                                    {riskData.identified_risks.map((r, i) => (
                                        <div className="ai-list-item" key={i}>
                                            <div className="ai-list-bullet" style={{ background: '#ef4444' }} />
                                            {r}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Bottlenecks */}
                            {(riskData.bottlenecks || []).length > 0 && (
                                <div className="ai-section">
                                    <div className="ai-section-title">Bottlenecks</div>
                                    {riskData.bottlenecks.map((b, i) => (
                                        <div className="ai-list-item" key={i}>
                                            <div className="ai-list-bullet" style={{ background: '#f59e0b' }} />
                                            {b}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Recommendations */}
                            {(riskData.recommendations || []).length > 0 && (
                                <div className="ai-section">
                                    <div className="ai-section-title">Recommendations</div>
                                    {riskData.recommendations.map((rec, i) => (
                                        <div className="ai-list-item" key={i}>
                                            <div className="ai-list-bullet" style={{ background: '#10b981' }} />
                                            {rec}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="divider" />
                        </>
                    )}

                    {/* Weekly Summary */}
                    <button
                        className="btn btn-secondary"
                        style={{ width: '100%', justifyContent: 'center', fontSize: 13, marginTop: riskData ? 0 : 12 }}
                        onClick={handleWeeklySummary}
                        disabled={summaryLoading}
                        id="weekly-summary-btn"
                    >
                        {summaryLoading ? <span className="spinner spinner-dark" /> : <Sparkles size={14} />}
                        {summaryLoading ? 'Generating…' : 'Generate Weekly Summary'}
                    </button>
                </div>
            </div>

            {summaryData && (
                <WeeklySummaryModal
                    summary={summaryData}
                    onClose={() => setSummaryData(null)}
                />
            )}
        </>
    )
}
