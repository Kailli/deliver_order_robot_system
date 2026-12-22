# Phase 1 verification

Open a terminal in the `deliver_order_robot_system` repository root, where `pyproject.toml` is located. If you're one directory above it, run `cd deliver_order_robot_system`. If you activated a virtual environment outside the repository, run `deactivate` first. uv manages the project's own `.venv` automatically.

From the repository root, run:

```sh
uv sync --locked --python 3.13
uv run pytest -q
uv run ruff check .
uv run ruff format --check .
```

The test suite covers working login, wrong passwords, unknown and disabled users, invalid and missing tokens, role restrictions, and both health endpoints using an in-memory database. The CI workflow validates the migration and ORM schema against PostgreSQL.

To check a running API, open [Swagger](http://127.0.0.1:8000/docs). Submit the user and password to `POST /api/v1/auth/login`, paste the access token into **Authorize**, then call `GET /api/v1/auth/me`. A kitchen or admin account can call `GET /api/v1/kitchen/access`. Expect 403 for a customer account and 401 without a token.

Open the [operations dashboard](http://127.0.0.1:8000/) and confirm that FastAPI and PostgreSQL show **Online**. Sign in and verify your username, role, and kitchen access. Sign out and confirm the sign-in form returns. To rebuild the dashboard outside Docker, run `npm --prefix admin_dashboard ci` and `npm --prefix admin_dashboard run build` before starting FastAPI.

To smoke-test the Expo demo, choose a table, filter the menu, open a dish, add it to the cart, edit its quantity and note, then open chat from the header. The web export command checks the dependency and asset bundle.

Menu chat sends recent messages over HTTP to the local FastAPI `POST /api/v1/chat` endpoint. The restaurant assistant analyzes menu category, stated preferences, and budget to suggest items from the sample menu; it does not call an external AI service and needs no AI key. In the app, try **Recommend a drink**, **Show menu**, and **Opening hours**. Also try `Recommend a drink under 4,000 MMK` and `စပ်တာမကြိုက်ဘူး`; the assistant should use the stated preference and avoid claiming undocumented spice or ingredient facts.

```sh
cd mobile_app
npm ci
npm run build:web
```

Subsequent phases need order and resource-access tests, purchase idempotency, kitchen and delivery state transitions, recommendation filtering, analytics, model fallback, upload checks, and robot obstacle and offline recovery tests.
