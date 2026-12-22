# Architecture

The Phase 1 API is a FastAPI modular monolith. Routers handle HTTP and authorization, schemas validate boundary data, services implement authentication, repositories query user records, and SQLAlchemy models define the persisted schema. Alembic applies schema changes independently of the application process.

The workspace includes Orion's Expo screens as a local demo with its own menu and cart data. FastAPI serves the built React dashboard on the same origin as the health, authentication, and kitchen permission APIs.

```mermaid
flowchart TB
    Mobile["Orion Expo demo"]
    Dashboard["Operations dashboard / Swagger"] --> API["FastAPI"]
    API --> Auth["Authentication and role checks"]
    API --> Health["Readiness"]
    Auth --> Users["User repository"]
    Users --> DB[("PostgreSQL")]
    Health --> DB
    Alembic --> DB
    Mobile -. "Planned integration" .-> API
```

## Target architecture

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
        Assistant["Menu assistant and speech"]
        API --> Auth & Menu & Orders & Delivery & Feedback & Analytics & Assistant
    end

    Auth & Menu & Orders & Delivery & Feedback & Analytics --> Postgres[("PostgreSQL")]
    API --> Redis[("Redis")]
    Assistant --> Menu & Orders & Analytics
    Assistant --> Qwen["Local Qwen via Ollama"]
    Assistant --> Whisper["Optional Faster-Whisper"]
    Feedback --> NLP["Local feedback classifier"]
    Analytics --> Forecast["Experimental demand forecast"]
    Delivery --> Simulator["RobotAdapter and simulator"]
    Simulator --> Planner["A* on a configurable floor map"]
    Delivery -. "Future hardware adapter" .-> ROS["ROS 2 / Nav2"]
```

## Delivery sequence for implementation

1. Persist table sessions, menu records, price snapshots, and status history. Use database transactions and idempotency keys to preserve order consistency across retries.
2. Connect the Expo customer app and staff dashboard. Publish order events after the corresponding transaction commits.
3. Compute analytics and recommendations from persisted menu and order records. Keep experimental prediction metrics separate from measured sales.
4. Ground assistant responses in validated menu and order queries. Keep the deterministic fallback available independently of local models.
5. Assign delivery tasks transactionally. Run path planning, safety controls, and recovery in the simulator and publish telemetry to the clients.
6. Verify the entire workflow in CI and document deployment, screenshots, and remaining integration limits.
