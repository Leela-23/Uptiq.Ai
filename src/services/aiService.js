const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

async function callGroq(systemPrompt, userMessage) {
    if (!GROQ_API_KEY || GROQ_API_KEY === 'your_groq_api_key_here') {
        throw new Error('Please set your VITE_GROQ_API_KEY in the .env file.')
    }

    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
            ],
            temperature: 0.4,
            max_tokens: 1024,
            response_format: { type: 'json_object' },
        }),
    })

    if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err?.error?.message || `Groq API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('Empty response from Groq API.')

    try {
        return JSON.parse(content)
    } catch {
        throw new Error('Failed to parse AI response as JSON.')
    }
}

// ── Feature 1: Project Risk Analysis ────────────────────────────────────────
export async function analyzeProjectRisk(project, tasks) {
    const today = new Date()
    const deadline = new Date(project.deadline)
    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24))

    const overdueTasks = tasks.filter((t) => {
        if (!t.due_date || t.status === 'Completed') return false
        return new Date(t.due_date) < today
    })

    const blockedTasks = tasks.filter((t) => t.status === 'Blocked')
    const notStarted = tasks.filter((t) => t.status === 'Not Started')
    const highPriority = tasks.filter((t) => t.priority === 'High')
    const completed = tasks.filter((t) => t.status === 'Completed')

    const systemPrompt = `You are a senior project manager and delivery risk consultant with 15+ years of experience.
Your job is to analyze project data and return a structured risk assessment.
You must return ONLY valid JSON matching this exact structure:
{
  "risk_score": <number 0-100>,
  "risk_level": "<Low|Medium|High>",
  "identified_risks": [<string>, ...],
  "bottlenecks": [<string>, ...],
  "recommendations": [<string>, ...]
}
Be specific, actionable and reference actual data from the project. Do not give generic advice.
Arrays should have 2-4 items each. Recommendations must be strategic and concise.`

    const userMessage = `Analyze this project for risk:

PROJECT: "${project.title}"
Status: ${project.status} | Priority: ${project.priority}
Start: ${project.start_date} | Deadline: ${project.deadline} | Days Remaining: ${daysLeft}
Description: ${project.description || 'N/A'}

TASK BREAKDOWN (${tasks.length} total):
- Completed: ${completed.length}
- In Progress: ${tasks.filter((t) => t.status === 'In Progress').length}
- Not Started: ${notStarted.length}
- Blocked: ${blockedTasks.length}
- Overdue: ${overdueTasks.length}
- High Priority: ${highPriority.length}

OVERDUE TASKS: ${overdueTasks.map((t) => `"${t.title}" (due ${t.due_date})`).join(', ') || 'None'}
BLOCKED TASKS: ${blockedTasks.map((t) => `"${t.title}"`).join(', ') || 'None'}

Generate a complete risk assessment JSON now.`

    return callGroq(systemPrompt, userMessage)
}

// ── Feature 2: AI Priority Suggestion ──────────────────────────────────────
export async function suggestTaskPriority(title, dueDate) {
    const today = new Date()
    const due = new Date(dueDate)
    const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24))

    const systemPrompt = `You are an expert productivity strategist and project coordinator.
Analyze the task title and due date to recommend a priority level and generate a professional task description.
Return ONLY valid JSON with this structure:
{
  "suggested_priority": "<Low|Medium|High>",
  "generated_description": "<string: 2-4 sentence professional task breakdown describing what needs to be done, key deliverables, and success criteria>"
}`

    const userMessage = `Task Title: "${title}"
Due Date: ${dueDate} (${daysUntilDue} days from today)

Suggest a priority and generate a professional description for this task.`

    return callGroq(systemPrompt, userMessage)
}

// ── Feature 3: Weekly Executive Summary ────────────────────────────────────
export async function generateWeeklySummary(project, tasks) {
    const today = new Date()
    const completed = tasks.filter((t) => t.status === 'Completed')
    const inProgress = tasks.filter((t) => t.status === 'In Progress')
    const blocked = tasks.filter((t) => t.status === 'Blocked')
    const overdue = tasks.filter((t) => {
        if (!t.due_date || t.status === 'Completed') return false
        return new Date(t.due_date) < today
    })

    const weekEnd = new Date(today)
    weekEnd.setDate(weekEnd.getDate() + 7)
    const upcoming = tasks.filter((t) => {
        if (!t.due_date || t.status === 'Completed') return false
        const d = new Date(t.due_date)
        return d >= today && d <= weekEnd
    })

    const systemPrompt = `You are a strategic project communications expert creating executive-level status reports.
Your summaries are read by C-suite executives and investors.
Write professionally, concisely, and with clarity.
Return ONLY valid JSON with this exact structure:
{
  "progress_overview": "<string: 2-3 sentence high-level overview>",
  "key_achievements": [<string>, ...],
  "delays": [<string>, ...],
  "next_focus_areas": [<string>, ...],
  "executive_summary": "<string: 3-4 sentence polished executive summary suitable for stakeholder sharing>"
}
Arrays should have 2-4 items. Be specific about actual tasks. Sound professional.`

    const userMessage = `Generate a weekly executive summary for this project:

PROJECT: "${project.title}" | Status: ${project.status} | Priority: ${project.priority}
Deadline: ${project.deadline}

COMPLETED THIS PERIOD (${completed.length}): ${completed.slice(0, 5).map((t) => `"${t.title}"`).join(', ') || 'None'}
IN PROGRESS (${inProgress.length}): ${inProgress.slice(0, 5).map((t) => `"${t.title}"`).join(', ') || 'None'}
BLOCKED (${blocked.length}): ${blocked.map((t) => `"${t.title}"`).join(', ') || 'None'}
OVERDUE (${overdue.length}): ${overdue.map((t) => `"${t.title}" due ${t.due_date}`).join(', ') || 'None'}
DUE NEXT 7 DAYS (${upcoming.length}): ${upcoming.map((t) => `"${t.title}"`).join(', ') || 'None'}

Generate the executive summary JSON now.`

    return callGroq(systemPrompt, userMessage)
}
