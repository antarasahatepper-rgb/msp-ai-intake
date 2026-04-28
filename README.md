# MSPbots AI Ticket Intake — PM Candidate Demo

## Overview
A prototype demonstrating how AI can help MSP client users submit cleaner, more complete support tickets while keeping humans in control.

## Problem
MSP dispatchers waste significant time on incomplete tickets — missing device names, vague symptoms, wrong categories, and duplicates. This prototype shows how AI assistance at intake time reduces that friction.

## How to Run
```bash
cd msp-ai-intake
npm install
npm run dev
```
Open http://localhost:5173

## Demo Scenarios (3-5 minute walkthrough)

1. **Happy Path**: Select scenario 1 (Outlook Password) → Analyze → Review → Submit → See in Dispatcher
2. **Missing Info**: Select scenario 2 (Vague Computer) → See low confidence + clarification prompts → Answer questions → Review
3. **Security Guardrail**: Select scenario 5 (Security) → See Human Review Required → Cannot auto-submit
4. **Duplicate Warning**: Select scenario 4 (Printer) → See duplicate TCK-1042 → Choose action
5. **Access Guardrail**: Select scenario 8 (Access Request) → See Human Review Required

## What is Mocked
- AI analysis (deterministic keyword logic)
- Ticket IDs (random TCK-XXXX)
- Existing tickets (hardcoded)
- Companies (5 hardcoded)
- All data persisted in localStorage only

## V1 Scope
- Portal intake form
- AI suggestions (summary, category, priority, impact, device)
- Clarification prompts
- Required field validation
- Duplicate warning
- Human review before submit
- Dispatcher view

## Out of Scope
- Real PSA integration (ConnectWise, Autotask, Halo)
- Real LLM/AI API
- Authentication
- Database
- Billing
- Auto-assignment
- Auto-resolution
- Email/chat ingestion

## V2+ Roadmap
- PSA writeback
- Email intake
- Teams/Slack intake
- Client-specific fields
- Learning from dispatcher corrections
- Auto-routing recommendations
- KB article suggestions
- Admin configuration panel
- Analytics dashboard

## PM Test Requirements Coverage
| Requirement | Implementation |
|---|---|
| Happy path | Scenario 1 (Outlook) |
| Missing info | Scenario 2 (Vague), Scenario 3 (Unclear) |
| Wrong category | Needs Review fallback |
| Duplicate warning | Scenario 4 (Printer), TCK-1042 |
| Security guardrail | Scenario 5, Human Review Required flag |
| AI suggestions | Summary, Category, Priority, Impact, Device |
| Editable AI fields | All fields editable with edit tracking |
| Review before submit | Step 4 with confirmation checkbox |
| Dispatcher view | Dispatcher tab with filters |
| Pilot metrics | Metrics tab with 5 KPIs |
