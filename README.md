# BudgetLens

AI-assisted government spending explorer built for non-technical users.

---

# Problem Statement

Most public spending datasets are technically accessible, but not practically understandable for everyday users.

A policy analyst, journalist, city council member, or operations stakeholder may want answers like:

- Which vendors received the most funding?
- How did spending change year over year?
- Were there unusual payment spikes?
- Which categories are growing fastest?

But traditional BI tools usually require:
- SQL knowledge
- dashboard training
- complex filtering
- understanding raw government datasets

The goal of this project was to reduce that complexity and create a simple, guided experience where users can ask questions in plain English and immediately receive understandable summaries, charts, and insights.

---

# Solution Overview

BudgetLens is a lightweight AI-style analytics dashboard built as a frontend-only proof of concept using React and TypeScript.

The experience is intentionally designed around non-technical users.

Instead of exposing:
- SQL
- raw database concepts
- complex filters
- BI terminology

the app provides:
- guided question prompts
- natural-language style interaction
- plain-English summaries
- simplified visual analytics
- AI-style insights

The application uses keyword-based query routing to simulate an AI-assisted analytics experience without requiring backend infrastructure or external AI APIs.

---

# Core Features

## Natural Language Question Interface

Users can type questions such as:

- “Which vendors received the largest payments?”
- “How did spending change year by year?”
- “Were there unusual payment spikes?”

The application maps these questions to supported analytics workflows and dynamically updates:
- summaries
- charts
- insights
- results tables

---

## Suggested Questions

To reduce user friction and guide exploration, the interface includes pre-built suggested questions for common analytics use cases.

This helps non-technical users understand:
- what kinds of questions are supported
- how to interact with the application
- how to explore the dataset without needing prior analytics experience

---

## AI Insight Summaries

Each dashboard mode generates simplified AI-style insights in plain English.

Example:

> “Year-over-year spending declined between the most recent periods, which may indicate budget tightening or shifted program priorities.”

The goal was to make the data feel approachable instead of overwhelming.

---

## Interactive Visualizations

The application dynamically renders charts for:
- top vendors
- spending by category
- year-over-year trends
- unusual spending spikes

The visualizations are intentionally simplified and optimized for readability rather than advanced BI customization.

---

## Results Table

Each analytics mode includes a summarized data table showing the underlying records used for the visualization.

This provides transparency and makes the insights easier to validate.

---

# Technical Stack

## Frontend
- React
- TypeScript
- Vite

## Data Handling
- XLSX parsing
- CSV-based local dataset loading

## Visualization
- Recharts

## Styling
- Custom CSS
- Dark themed responsive UI

---

# Architectural Decisions

## Frontend-Only Architecture

This project intentionally avoids:
- backend services
- authentication
- databases
- OpenAI APIs
- vector databases
- server-side processing

Reasoning:

The challenge emphasized rapid product thinking, usability, and proof-of-concept execution rather than production-scale infrastructure.

A frontend-only architecture allowed faster iteration and clearer demonstration of the core UX concept.

---

## Guided Analytics Instead of Open Querying

Initially, I considered building a more traditional BI-style dashboard with filters and raw dataset exploration.

However, I intentionally simplified the experience because the target audience was explicitly non-technical.

Instead of exposing raw querying capabilities, I focused on:
- guided prompts
- opinionated analytics flows
- simplified summaries
- curated questions

This created a more approachable user experience.

---

## Simulated AI Experience

The application uses deterministic keyword matching instead of a live LLM integration.

This decision was intentional for the prototype because:
- it reduced infrastructure complexity
- improved reliability during evaluation
- allowed predictable demo behavior
- kept the focus on UX and product thinking

In a production implementation, this layer could later be replaced with:
- OpenAI APIs
- semantic query understanding
- retrieval-augmented analytics
- conversational exploration

---

# Production Improvements (Future Scope)

With additional time, I would extend the project with:

- real LLM-powered query interpretation
- backend analytics APIs
- semantic search
- role-based access control
- query history
- saved dashboards
- streaming analytics
- data refresh pipelines
- anomaly detection models
- export and reporting workflows

I would also introduce:
- observability
- structured logging
- analytics event tracking
- caching
- API governance
- usage telemetry

before considering production deployment.

---

# AI Usage Log

## Interaction 1 — Initial Product Direction

I used AI tools to brainstorm possible approaches for helping non-technical users explore government spending data.

The initial AI suggestions leaned toward traditional analytics dashboards with filters and dense tables.

I redirected the implementation toward:
- guided questions
- simplified summaries
- conversational UX
- plain-English insights

because I believed that better aligned with the challenge goals.

---

## Interaction 2 — Query Routing and UX Flow

I used AI assistance to help structure the keyword-based query routing system and connect the natural-language input box to different dashboard modes.

I refined the generated logic to:
- support fallback states
- improve query mapping
- simplify unsupported-question handling
- ensure the UX remained predictable during demos

---

## Interaction 3 — UI Simplification

AI initially suggested more complex enterprise dashboard layouts with multiple charts and analytics panels visible simultaneously.

I intentionally simplified the interface into:
- one primary interaction flow
- guided prompts
- focused charts
- summarized insights

to reduce cognitive overload for non-technical users.

---

# Running the Project

## Install dependencies

```bash
npm install