FROM node:22-slim AS dashboard
WORKDIR /build
COPY admin_dashboard/package*.json ./
RUN npm ci --no-audit --no-fund
COPY admin_dashboard/index.html admin_dashboard/tsconfig.json admin_dashboard/vite.config.js ./
COPY admin_dashboard/src ./src
RUN npm run build

FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:0.12.3 /uv /usr/local/bin/uv
WORKDIR /srv/orion
ENV PYTHONPATH=/srv/orion/backend \
    PATH=/srv/orion/.venv/bin:$PATH \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev && useradd --system --no-create-home orion
COPY alembic.ini ./
COPY backend ./backend
COPY --from=dashboard /build/dist ./admin_dashboard/dist
USER orion
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
