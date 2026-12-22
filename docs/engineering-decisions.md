# Engineering decisions

## FastAPI and a modular monolith

Orion's ordering demo keeps menu, cart, and table state in the client. FastAPI supplies a versioned server contract with Pydantic validation and OpenAPI documentation. Keeping business modules in one process will let order creation, price snapshots, and status history share a PostgreSQL transaction. A future robot worker can use the same persisted order and task contracts.

## Authentication

Passwords are hashed through pwdlib with Argon2. JWTs carry a subject, bounded expiration, issuer, and audience. Each protected request loads the active user and checks their current database role. The kitchen access endpoint exercises this rule before the kitchen queue is implemented.

## Demo migration

The initial mobile import uses the user-owned Expo screens and assets. Customers can select a table indoors without GPS and preview the menu and cart. The next phase will replace local sample records with menu and table endpoints and require a saved order before checkout displays success.
