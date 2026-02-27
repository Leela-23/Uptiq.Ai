/**
 * TaskSphere — Realistic Demo Data Seeder
 * Generates ~80 projects + ~600 tasks of real startup/tech content
 * and seeds the Zustand localStorage key on first visit.
 */

const PRIORITIES = ['Low', 'Medium', 'High']
const STATUSES = ['Planning', 'In Progress', 'Completed']
const TASK_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Blocked']

/* ─── Helpers ──────────────────────────────────────── */
function uid() {
    return Math.random().toString(36).slice(2, 11) + Date.now().toString(36)
}
function randEl(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function daysFromNow(n) {
    const d = new Date()
    d.setDate(d.getDate() + n)
    return d.toISOString().split('T')[0]
}
function daysAgo(n) { return daysFromNow(-n) }

/* ─── Project Templates ─────────────────────────────── */
const projectTemplates = [
    // SaaS / Product
    { title: 'CRM Platform Rebuild', domain: 'SaaS' },
    { title: 'AI Chatbot Integration', domain: 'AI' },
    { title: 'Payment Gateway Upgrade', domain: 'FinTech' },
    { title: 'Mobile App — iOS Launch', domain: 'Mobile' },
    { title: 'Mobile App — Android', domain: 'Mobile' },
    { title: 'Analytics Dashboard v2', domain: 'Data' },
    { title: 'User Onboarding Redesign', domain: 'UX' },
    { title: 'API Rate Limiting System', domain: 'Backend' },
    { title: 'Multi-tenant Architecture', domain: 'Backend' },
    { title: 'OAuth 2.0 SSO Integration', domain: 'Auth' },
    { title: 'Real-time Notifications Engine', domain: 'Backend' },
    { title: 'Data Pipeline Modernization', domain: 'Data' },
    { title: 'ML Model Deployment Pipeline', domain: 'AI' },
    { title: 'Customer Portal Revamp', domain: 'UX' },
    { title: 'Subscription Billing Engine', domain: 'FinTech' },
    { title: 'Microservices Migration', domain: 'Backend' },
    { title: 'Kubernetes Cluster Setup', domain: 'DevOps' },
    { title: 'CI/CD Pipeline Overhaul', domain: 'DevOps' },
    { title: 'GDPR Compliance Audit', domain: 'Compliance' },
    { title: 'SOC 2 Certification', domain: 'Compliance' },
    { title: 'Email Marketing Automation', domain: 'Marketing' },
    { title: 'SEO Overhaul & Content Hub', domain: 'Marketing' },
    { title: 'Affiliate Program Launch', domain: 'Growth' },
    { title: 'Referral System Build', domain: 'Growth' },
    { title: 'B2B Enterprise Features', domain: 'Product' },
    { title: 'White-label Solution', domain: 'Product' },
    { title: 'Marketplace Integration Hub', domain: 'Product' },
    { title: 'AR Product Viewer', domain: 'Innovation' },
    { title: 'Voice Assistant Integration', domain: 'AI' },
    { title: 'Blockchain Audit Trail', domain: 'Innovation' },
    { title: 'GraphQL API Migration', domain: 'Backend' },
    { title: 'React Native Rewrite', domain: 'Mobile' },
    { title: 'Design System v3', domain: 'UX' },
    { title: 'A/B Testing Framework', domain: 'Growth' },
    { title: 'Localization & i18n', domain: 'Product' },
    { title: 'Dark Mode Implementation', domain: 'UX' },
    { title: 'Offline Mode & PWA', domain: 'Mobile' },
    { title: 'Webhook Management Console', domain: 'Platform' },
    { title: 'Admin Panel Overhaul', domain: 'Platform' },
    { title: 'Support Ticket System', domain: 'Operations' },
    { title: 'Internal Wiki & Docs', domain: 'Operations' },
    { title: 'DevOps Monitoring Dashboard', domain: 'DevOps' },
    { title: 'Cost Optimization Initiative', domain: 'Operations' },
    { title: 'Partner API Program', domain: 'Growth' },
    { title: 'Data Warehouse Migration', domain: 'Data' },
    { title: 'BI Reporting Suite', domain: 'Data' },
    { title: 'Security Penetration Testing', domain: 'Security' },
    { title: 'CDN & Performance Optimization', domain: 'DevOps' },
    { title: 'Load Testing & Scalability', domain: 'Backend' },
    { title: 'Customer Success Playbook', domain: 'Operations' },
    { title: 'Product Hunt Launch', domain: 'Marketing' },
    { title: 'Investor Deck MVP Demo', domain: 'Product' },
    { title: 'Open Source SDK Release', domain: 'Platform' },
    { title: 'Competitive Intelligence Tool', domain: 'Growth' },
    { title: 'AI Risk Scoring Engine', domain: 'AI' },
    { title: 'NLP Sentiment Analysis', domain: 'AI' },
    { title: 'Fraud Detection System', domain: 'FinTech' },
    { title: 'Automated QA Test Suite', domain: 'QA' },
    { title: 'Frontend Performance Sprint', domain: 'Frontend' },
    { title: 'Accessibility Audit (WCAG)', domain: 'UX' },
    { title: 'Video Conferencing Integration', domain: 'Platform' },
    { title: 'Calendar & Scheduling Module', domain: 'Product' },
    { title: 'Role-based Access Control', domain: 'Auth' },
    { title: 'Audit Logging System', domain: 'Compliance' },
    { title: 'iOS Push Notifications', domain: 'Mobile' },
    { title: 'Android Deep Linking', domain: 'Mobile' },
    { title: 'Chrome Extension', domain: 'Platform' },
    { title: 'Slack & Teams Integration', domain: 'Platform' },
    { title: 'Zapier / Make Automation', domain: 'Platform' },
    { title: 'Self-serve Onboarding Flow', domain: 'Growth' },
    { title: 'Churn Prediction Model', domain: 'AI' },
    { title: 'Cohort Retention Analysis', domain: 'Data' },
    { title: 'Geo-expansion: APAC', domain: 'Growth' },
    { title: 'SOC Dashboard & Alerts', domain: 'Security' },
    { title: 'Zero-downtime Deployment', domain: 'DevOps' },
    { title: 'Database Sharding Strategy', domain: 'Backend' },
    { title: 'E2E Testing with Playwright', domain: 'QA' },
    { title: 'Growth Hackathon Sprint', domain: 'Growth' },
    { title: 'Q1 Performance Review Portal', domain: 'Operations' },
]

/* ─── Task Templates by domain ─────────────────────── */
const tasksByDomain = {
    SaaS: ['Scope feature requirements', 'Design database schema', 'Build REST endpoints', 'Write unit tests', 'Code review pass', 'Deploy to staging', 'UAT sign-off', 'Prod deploy & monitor'],
    AI: ['Curate training dataset', 'Feature engineering', 'Model selection & baseline', 'Hyperparameter tuning', 'Evaluation & metrics', 'Model serving API', 'A/B shadow test', 'Production cutover'],
    FinTech: ['PCI-DSS gap analysis', 'Vendor security review', 'Sandbox integration', 'Error handling & retry logic', 'Reconciliation logic', 'Load test payment flows', 'Compliance sign-off', 'Go-live checklist'],
    Mobile: ['Wireframes & user flows', 'Component library setup', 'Core screens implementation', 'Offline support', 'Push notification setup', 'Deep links & universal links', 'App Store submission', 'Beta TestFlight release'],
    Data: ['Audit current data sources', 'Define data model', 'ETL pipeline design', 'Implement transformations', 'Data quality checks', 'Build reporting layer', 'Dashboard wireframes', 'Stakeholder sign-off'],
    UX: ['User research interviews', 'Affinity mapping', 'Persona creation', 'Low-fi wireframes', 'Prototype in Figma', 'Usability testing', 'Dev handoff docs', 'Iteration from feedback'],
    Backend: ['API design & spec', 'Auth middleware', 'Core business logic', 'Caching strategy', 'Rate limiting', 'Error handling', 'Performance profiling', 'Integration tests'],
    Auth: ['OAuth flow design', 'Token refresh logic', 'Session management', 'MFA implementation', 'Security audit', 'Penetration test', 'Docs & runbooks', 'QA sign-off'],
    DevOps: ['Infra requirements', 'Terraform modules', 'CI pipeline config', 'CD pipeline config', 'Secrets management', 'Alerting & PagerDuty', 'Runbook documentation', 'DR drill'],
    Compliance: ['Gap assessment', 'Policy documentation', 'Control implementation', 'Evidence collection', 'Internal audit', 'External audit prep', 'Remediation tracking', 'Certification received'],
    Marketing: ['Campaign strategy deck', 'Audience segmentation', 'Content calendar', 'Creative assets', 'Email sequences', 'Landing page A/B test', 'Launch & monitor KPIs', 'Post-campaign report'],
    Growth: ['Hypothesis & metrics', 'Landing page update', 'Funnel instrumentation', 'Experiment setup', 'Statistical analysis', 'Iteration cycle', 'Scale winning variant', 'Learnings doc'],
    Product: ['PRD writing', 'Stakeholder alignment', 'Engineer estimation', 'Sprint planning', 'Feature flag setup', 'Beta group rollout', 'Full release', 'Retrospective'],
    Innovation: ['Research & feasibility', 'PoC prototype', 'Technical assessment', 'Pitch to leadership', 'Budget approval', 'Build MVP', 'Internal pilot', 'Roadmap inclusion'],
    Platform: ['API spec design', 'SDK skeleton', 'Core endpoints', 'Documentation site', 'Developer sandbox', 'Partner onboarding', 'Version management', 'Public launch'],
    Operations: ['Current-state audit', 'Process mapping', 'Tool evaluation', 'Implementation plan', 'Pilot with team', 'Training sessions', 'Full rollout', 'Retrospective & KPIs'],
    Security: ['Threat modelling', 'Vulnerability scan', 'Pen test engagement', 'Finding remediation', 'Re-test validation', 'Security report', 'Board presentation', 'Continuous monitoring'],
    QA: ['Test plan writing', 'Environment setup', 'Smoke test suite', 'Regression suite', 'Performance test cases', 'Automation framework', 'CI integration', 'Quality gate metrics'],
    Frontend: ['Bundle analysis', 'Lazy loading strategy', 'Image optimization', 'Code splitting', 'Core Web Vitals baseline', 'Lighthouse CI', 'Cache-control headers', 'Final score report'],
}

/* ─── Generate Data ─────────────────────────────────── */
export function generateSeedData() {
    const projects = []
    const tasks = []

    // Use all 80 templates, then duplicate with suffixes to hit more
    const allTemplates = []
    const quarters = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026']
    const teams = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Epsilon']

    // 80 base + 80*4 suffix duplicates = 400 ish projects
    projectTemplates.forEach((t) => {
        allTemplates.push({ ...t, suffix: '' })
        quarters.slice(0, 2).forEach((q) => allTemplates.push({ ...t, suffix: ` — ${q}` }))
        teams.slice(0, 2).forEach((team) => allTemplates.push({ ...t, suffix: ` [Team ${team}]` }))
    })

    // Cap to exactly what we want
    const sliced = allTemplates.slice(0, 120)

    sliced.forEach((tmpl, idx) => {
        const pId = uid()
        const status = STATUSES[idx % 3]
        const priority = PRIORITIES[idx % 3]
        const startOffset = randInt(-120, -7)
        const deadlineOffset = randInt(7, 180)
        const createdAt = new Date(Date.now() + startOffset * 86400000).toISOString()

        const descriptions = {
            SaaS: 'Full rebuild using modern stack. Improve reliability, scalability, and developer experience.',
            AI: 'Integrate LLM capabilities to automate workflows and provide intelligent recommendations.',
            FinTech: 'Upgrade payment infrastructure for PCI compliance and improved conversion rates.',
            Mobile: 'Native mobile application with offline capabilities and seamless push notifications.',
            Data: 'Modernize data pipelines and build self-serve analytics for all business units.',
            UX: 'Research-driven redesign improving usability, accessibility, and conversion.',
            Backend: 'API performance and reliability improvements to support 10x growth.',
            Auth: 'Enterprise-grade authentication with SSO, MFA, and advanced session policies.',
            DevOps: 'Infrastructure automation for faster deploys, improved uptime, and cost efficiency.',
            Compliance: 'Meet regulatory requirements and prepare for third-party audits.',
            Marketing: 'Multi-channel campaign to drive pipeline and brand awareness.',
            Growth: 'Data-driven growth experiments to improve activation and retention.',
            Product: 'New product capabilities prioritized from customer feedback and roadmap.',
            Innovation: 'Exploratory initiative to evaluate emerging technologies for competitive advantage.',
            Platform: 'Developer platform capabilities enabling third-party integrations.',
            Operations: 'Process improvements to scale team efficiency and reduce toil.',
            Security: 'Comprehensive security assessment and remediation to protect customer data.',
            QA: 'Automated quality assurance infrastructure for continuous reliability.',
            Frontend: 'Core Web Vitals improvement and frontend performance optimization.',
        }

        projects.push({
            id: pId,
            title: tmpl.title + tmpl.suffix,
            description: descriptions[tmpl.domain] || 'Strategic initiative to drive business outcomes.',
            start_date: daysAgo(-startOffset),
            deadline: daysFromNow(deadlineOffset),
            priority,
            status,
            created_at: createdAt,
        })

        // Tasks per project (6-12)
        const domainTasks = tasksByDomain[tmpl.domain] || tasksByDomain.SaaS
        const numTasks = randInt(6, Math.min(12, domainTasks.length))
        const taskStatuses = status === 'Completed'
            ? ['Completed', 'Completed', 'Completed']
            : status === 'Planning'
                ? ['Not Started', 'Not Started', 'In Progress', 'Blocked']
                : ['In Progress', 'Completed', 'Not Started', 'Blocked', 'In Progress', 'Completed']

        for (let t = 0; t < numTasks; t++) {
            const dueOffset = randInt(-20, deadlineOffset + 10)
            tasks.push({
                id: uid(),
                project_id: pId,
                title: domainTasks[t % domainTasks.length],
                description: `${domainTasks[t % domainTasks.length]} as part of ${tmpl.title}.`,
                due_date: daysFromNow(dueOffset),
                priority: randEl(PRIORITIES),
                status: randEl(taskStatuses),
                effort: randEl([2, 4, 6, 8, 12, 16, 20, 24]),
                created_at: createdAt,
            })
        }
    })

    return { projects, tasks }
}

/* ─── Seed only if localStorage is empty ────────────── */
export function seedIfEmpty() {
    const existing = localStorage.getItem('tasksphere-storage')
    if (existing) {
        try {
            const parsed = JSON.parse(existing)
            // If there's already real data, skip seeding
            if (parsed?.state?.projects?.length > 0) return
        } catch {
            // corrupted, re-seed
        }
    }

    const { projects, tasks } = generateSeedData()
    const seedPayload = JSON.stringify({
        state: { projects, tasks },
        version: 0,
    })
    localStorage.setItem('tasksphere-storage', seedPayload)
    console.info(`[TaskSphere] 🌱 Seeded ${projects.length} projects and ${tasks.length} tasks`)
}
