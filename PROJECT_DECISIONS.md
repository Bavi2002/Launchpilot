# LaunchPilot – Project Decisions (ADR Log)

Documents key architecture and technology decisions and *why* they were made.

## ADR-001: Modular Monolith Architecture
- **Decision:** Start with a single Spring Boot backend, one PostgreSQL database, and one React + TypeScript frontend.
- **Why:** Easy to develop, debug, deploy locally, and explain in Associate Software Engineer interviews. Avoids unnecessary microservice complexity.

## ADR-002: Java 17 LTS (Already Installed)
- **Decision:** Target Java 17 LTS for LaunchPilot backend development.
- **Why:** Java 17 is already installed on the machine, is a Long-Term Support (LTS) release, and is fully supported by Spring Boot 3.x. Maven currently points to Java 25, so we will configure `JAVA_HOME` (or toolchain) to use Java 17 for consistent builds.

## ADR-003: PostgreSQL via Docker (Pending Stage 3)
- **Decision:** Use Docker (already installed: `29.10.2`) to run PostgreSQL 16 locally instead of installing a host DB server immediately.
- **Why:** Clean local environment, reproducible database setup, and directly prepares for Stage 8 (Docker & Deployment).
