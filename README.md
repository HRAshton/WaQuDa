# WaQuDa: Quests Dashboard for World of Warcraft

WaQuDa is a web application that provides a dashboard for tracking quests
in World of Warcraft. It allows players to manage their quest progress,
view available quests, and organize their questing experience in a user-friendly
interface.

**Warning:** It supports only AzerothCore servers. More important, it is not
secure and must only be used in a local servers, since it is not protected
against users with malicious intent.

It is not recommended to use it on public servers.

## Installation

Install frontend dependencies:

```sh
pnpm install
```

Start the GraphJin backend:

```sh
docker compose up
```

Start the React frontend:

```sh
pnpm dev
```

The frontend reads GraphQL from `VITE_GRAPHQL_URL`, defaulting to`n`/api/v1/graphql`. In development, Vite proxies that path to`n`http://localhost:8080/api/v1/graphql`, so browser requests stay same-origin`nand avoid CORS preflight failures.

