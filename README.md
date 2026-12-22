# Deliver Order Robot System

Restaurant ordering and robotic delivery platform. The current repository is an early demo: it includes the operations API and dashboard plus a customer-facing Expo prototype. Ordering persistence, kitchen workflow, and robot delivery are future phases.

## Current features

- **Operations dashboard:** checks FastAPI and PostgreSQL health, signs users in, shows the current account role, and checks kitchen access.
- **FastAPI:** provides live/readiness health checks, JWT login and account profile endpoints, and a role-protected kitchen access check.
- **PostgreSQL:** stores application users and roles. Alembic applies the schema; the seed command interactively creates demo accounts.
- **Expo customer demo:** lets a guest select a table, search and filter the sample menu, set quantity and notes, and edit a client-side cart. Cart contents are held in app memory and are not submitted or persisted.
- **Orion Mini chat:** sends recent chat messages to `POST /api/v1/chat`. A local rules-based analyzer reads menu category, stated preferences, and budget and returns suggestions from the sample menu. It makes no external AI call and needs no API key.

There is no checkout/order API, kitchen order queue, saved table session, analytics pipeline, or robot-control integration yet. The mobile menu and cart remain a prototype separate from the backend ordering domain.

## App preview

<table>
  <tr>
    <td align="center" width="33%">
      <a href="images/restaurant-home.png"><img src="images/restaurant-home.png" alt="Orion restaurant table selection screen" width="100%" /></a>
      <br /><strong>Choose a table</strong>
    </td>
    <td align="center" width="33%">
      <a href="images/food-menu.png"><img src="images/food-menu.png" alt="Orion sample food menu with categories and prices" width="100%" /></a>
      <br /><strong>Browse the menu</strong>
    </td>
    <td align="center" width="33%">
      <a href="images/ai-chat.png"><img src="images/ai-chat.png" alt="Orion Mini restaurant menu analysis chat" width="100%" /></a>
      <br /><strong>Ask Orion Mini</strong>
    </td>
  </tr>
</table>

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

Create a database and user in PostgreSQL and set `DATABASE_URL` and `JWT_SECRET` in `.env` using `.env.example` as a guide. The restaurant chat runs a lightweight local analysis of menu categories, stated preferences, and budget; it does not require an external AI account or API key.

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

Open the URL printed by Expo. Table, menu, and cart screens work as a client-side demo. Chat calls the FastAPI service on port 8000, so start the API to use Orion Mini. No external AI key is needed. The imported app retains Expo SDK 51, so native testing requires an SDK-compatible client.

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
flowchart TB
    subgraph Customer["Customer demo · Expo"]
        Guest["Guest"] --> Table["Choose table"]
        Table --> Menu["Search / filter sample menu"]
        Menu --> Cart["Edit in-memory cart"]
        Guest --> ChatUI["Orion Mini chat"]
    end

    subgraph Service["FastAPI · localhost:8000"]
        ChatAPI["POST /api/v1/chat"] --> Mini["Local preference and budget rules"]
        Mini --> SampleMenu["Sample menu catalog"]
        Health["/health/live and /health/ready"]
        Login["/api/v1/auth/login and /api/v1/auth/me"]
        Kitchen["/api/v1/kitchen/access · role protected"]
    end

    ChatUI -->|"recent messages"| ChatAPI
    Dashboard["Operations dashboard"] --> Health
    Dashboard --> Login
    Dashboard --> Kitchen
    Login --> Users["Identity users and roles"]
    Kitchen --> Users
    Users --> DB[("PostgreSQL")]
    Health --> DB
    Alembic["Alembic migrations"] --> DB

    Cart -. "No order submission or persistence yet" .-> Future["Future ordering API"]
```

For the end-to-end behavior, see the [current architecture and flow](docs/architecture.md). The [database design](docs/database-design.md) documents the current users-and-roles schema and future order data. The [source review](docs/original-app.md) records what was carried forward from Orion.

See the [engineering decisions](docs/engineering-decisions.md) for the API, authentication, and demo migration.
