# Storage

The MVP uses `MemoryStore`, a process-local store for repositories, issues, pull requests, labels, and contributors.

## Memory Store

Memory storage is fast, simple, and ideal for local development and tests. It resets whenever the process restarts.

## Store Interface

The `Store` interface defines all methods used by routes and services. Future database implementations should match this contract so the API layer does not need to change.

## Future Adapters

TODO: add PostgreSQL storage adapter.

A PostgreSQL or SQLite adapter should add migrations, indexes, pagination-friendly queries, and durable indexing history.
