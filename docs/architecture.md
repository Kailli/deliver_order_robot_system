# Architecture

The Phase 1 API is a FastAPI modular monolith. Routers handle HTTP and authorization, schemas validate boundary data, services implement authentication, repositories query user records, and SQLAlchemy models define the persisted schema. Alembic applies schema changes independently of the application process.

The customer app is an Expo demo. Table selection, sample menu browsing, and cart edits stay in client memory; there is no checkout endpoint or saved order. Its chat calls the FastAPI menu-analysis endpoint, which uses a local rules-based analyzer and an in-code sample menu. The operations dashboard is served by FastAPI and uses the authentication, health, and kitchen-access APIs.

```mermaid
flowchart TB
    subgraph Mobile["Orion Expo customer demo"]
        Guest["Guest"] --> Table["Choose table"] --> Menu["Search / filter sample menu"]
        Menu --> Cart["Edit in-memory cart"]
        Guest --> ChatUI["Orion Mini chat"]
    end

    subgraph Backend["FastAPI"]
        Chat["POST /api/v1/chat"] --> Rules["Local intent, preference, and budget rules"]
        Rules --> Catalog["In-code sample menu"]
        Health["/health/live and /health/ready"]
        Auth["Login, profile, and role checks"]
    end

    ChatUI -->|"Recent turns"| Chat
    Dashboard["Operations dashboard"] --> Health
    Dashboard --> Auth
    Auth --> Users["Identity users and roles"]
    Users --> DB[("PostgreSQL")]
    Health --> DB
    Alembic["Alembic"] --> DB
    Cart -. "No order API yet" .-> Future["Planned ordering workflow"]
```

## Current request flows

```mermaid
sequenceDiagram
    actor Guest
    participant App as Expo customer app
    participant API as FastAPI menu assistant

    Guest->>App: Select a table and browse sample menu
    Guest->>App: Add items and edit quantities / notes
    Note over App: Table choice and cart stay in client memory
    Guest->>App: Send a menu question or preference
    App->>API: POST /api/v1/chat with recent turns
    API->>API: Match intent, category, budget, and preference terms
    API->>API: Choose category and filter menu items by budget
    API-->>App: Return menu answer or recommendations
    Note over API: No external AI service or API key
```

```mermaid
sequenceDiagram
    actor Staff
    participant Dashboard as Operations dashboard
    participant API as FastAPI
    participant DB as PostgreSQL

    Dashboard->>API: GET /health/live and /health/ready
    API->>DB: SELECT 1 for readiness
    DB-->>API: Database reachable
    API-->>Dashboard: Service status
    Staff->>Dashboard: Submit username and password
    Dashboard->>API: POST /api/v1/auth/login
    API->>DB: Find active user and verify password hash
    DB-->>API: User record
    API-->>Dashboard: 30-minute JWT
    Dashboard->>API: GET /api/v1/auth/me with bearer token
    API-->>Dashboard: Current username and role
    Dashboard->>API: GET /api/v1/kitchen/access
    API-->>Dashboard: Allowed or restricted by role
```

## Target architecture (planned)

```mermaid
flowchart TB
    subgraph Clients
        Mobile["React Native customer app"]
        Admin["React administration dashboard"]
        Kitchen["Kitchen display"]
    end

    Mobile --> API
    Admin --> API
    Kitchen --> API

    subgraph Backend["FastAPI modular monolith"]
        API["REST and WebSockets"]
        Auth["Authentication and RBAC"]
        Menu["Menu and table sessions"]
        Orders["Orders and kitchen"]
        Delivery["Delivery orchestration"]
        Feedback["Feedback"]
        Analytics["Analytics"]
        Assistant["Menu assistant: Orion Mini now, model adapter later"]
        API --> Auth & Menu & Orders & Delivery & Feedback & Analytics & Assistant
    end

    Auth & Menu & Orders & Delivery & Feedback & Analytics --> Postgres[("PostgreSQL")]
    API --> Redis[("Redis")]
    Assistant --> Menu & Orders & Analytics
    Assistant -. "Optional future enhancement" .-> Qwen["Local model via Ollama"]
    Assistant --> Whisper["Optional Faster-Whisper"]
    Feedback --> NLP["Local feedback classifier"]
    Analytics --> Forecast["Experimental demand forecast"]
    Delivery --> Simulator["RobotAdapter and simulator"]
    Simulator --> Planner["A* on a configurable floor map"]
    Delivery -. "Future hardware adapter" .-> ROS["ROS 2 / Nav2"]
```

The target diagram describes future work. Orders, kitchen displays, analytics, Redis, model serving, speech, and robot adapters are not part of the current runnable flow.

## Delivery sequence for implementation

1. Persist table sessions, menu records, price snapshots, and status history. Use database transactions and idempotency keys to preserve order consistency across retries.
2. Connect the Expo customer app and staff dashboard. Publish order events after the corresponding transaction commits.
3. Compute analytics and recommendations from persisted menu and order records. Keep experimental prediction metrics separate from measured sales.
4. Ground assistant responses in validated menu and order queries. Keep the deterministic fallback available independently of local models.
5. Assign delivery tasks transactionally. Run path planning, safety controls, and recovery in the simulator and publish telemetry to the clients.
6. Verify the entire workflow in CI and document deployment, screenshots, and remaining integration limits.
