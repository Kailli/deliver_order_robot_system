# Phase 1 database

```mermaid
erDiagram
    ROLE ||--o{ USER : grants
    ROLE {
        varchar name PK
    }
    USER {
        integer id PK
        varchar username UK
        varchar password_hash
        varchar role_name FK
        bool active
        timestamp created_at
    }
```

The Alembic migration seeds the admin, kitchen, and customer roles. A database constraint enforces lowercase usernames, a unique constraint prevents duplicate usernames, and the user role foreign key has an index. Provision application users with the interactive command documented in the README.

The customer demo's sample menu and cart are currently held in the app, and Orion Mini uses a small in-code catalog. Neither is persisted in this schema. The next migration will add restaurant tables, dining sessions, and menu data. Order records will reference a session and retain the name and unit price used at checkout.
