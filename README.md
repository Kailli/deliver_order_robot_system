# Deliver Order Robot System

AI-powered restaurant ordering and robotic delivery platform. The goal is to connect the customer ordering workflow, kitchen preparation, and simulated table delivery through a single backend.

**Phase 1** includes the FastAPI foundation, an operations dashboard served by the backend, and an Orion Expo demo. The API provides JWT login, role-based authorization, PostgreSQL migrations, account provisioning, and health checks. The demo provides table selection, menu browsing, cart editing, and scripted chat with sample data. Phase 2 will connect the customer workflow to the API.

## Repository setup

Use `deliver_order_robot_system` as the Git repository root. Run the commands below from that folder, where `pyproject.toml` and `docker-compose.yml` live.

- Commit `pyproject.toml`, `uv.lock`, and `.python-version` for the backend, plus the package manifests and lockfiles for `mobile_app` and `admin_dashboard`.
- Install uv for the backend and Node.js 22 with npm for the mobile demo. uv creates the local `.venv` and npm creates `mobile_app/node_modules` from the lockfiles.
- Commit `.env.example` as the configuration template. Git ignores the local `.env`, virtual environment, installed Node dependencies, and build output.

If your terminal is in `ml_in_prod`, enter `cd deliver_order_robot_system` first. If you activated the workspace's `.venv`, run `deactivate` so uv can use the project environment.

## Run the API with Docker

Start Docker Desktop and run these commands from this folder.

```sh
cp .env.example .env
docker compose up --build -d
docker compose ps
docker compose exec api python -m app.seed demo-admin admin
```

The account command prompts for a password. Open the [operations dashboard](http://127.0.0.1:8000/) and sign in with that account. The dashboard shows live API and database availability, your account role, and kitchen access. [Swagger](http://127.0.0.1:8000/docs) documents the API. Compose builds the dashboard and applies Alembic migrations before starting the API. Replace the example signing key and database password outside local development. Use a URL-safe database password in this Compose configuration.

## Run the API with local PostgreSQL

Create a database and user in PostgreSQL and set `DATABASE_URL` and `JWT_SECRET` in `.env` using `.env.example` as a guide.

```sh
uv sync --locked --python 3.13
npm --prefix admin_dashboard ci
npm --prefix admin_dashboard run build
uv run alembic upgrade head
PYTHONPATH=backend uv run python -m app.seed demo-admin admin
uv run uvicorn --app-dir backend app.main:app --reload
```

## Run the mobile demo

```sh
cd mobile_app
npm ci
npm run web
```

Open the URL printed by Expo. The web target works independently of the API. The imported app retains Expo SDK 51, so native testing requires an SDK-compatible client.

## Test

```sh
uv sync --locked --python 3.13
uv run pytest -q
uv run ruff check .
uv run ruff format --check .
```

See the [manual test steps](docs/testing.md) for expected authorization behavior and the Expo web build.

## Current architecture

```mermaid
flowchart LR
    Client["Operations dashboard / Swagger"] --> API["FastAPI"]
    API --> Auth["JWT authentication and role checks"]
    API --> Health["Database readiness"]
    Auth --> DB[("PostgreSQL")]
    Health --> DB
    Alembic --> DB
    Mobile["Orion Expo demo"] -. "Planned integration" .-> API
```

The [Phase 1 database design](docs/database-design.md) covers users and roles. The [architecture plan](docs/architecture.md) covers orders, analytics, local AI, and robot simulation. The [source review](docs/original-app.md) records what was carried forward from Orion and how the sample workflow behaves.

See the [engineering decisions](docs/engineering-decisions.md) for the API, authentication, and demo migration.
