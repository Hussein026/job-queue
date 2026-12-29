# Job Queue
Send jobs, let background workers do them, and watch the status live.
![Board](docs/board.png)
## Features
- Board: Queued, Running, Done, Failed
- Add many jobs at once, search, progress bar, retry failed jobs
- 2 workers run in parallel and never take the same job
- A job left by a dead worker is taken again after 30 seconds
## Tech
Angular, Node.js, Express, Go, MongoDB, Docker Compose, nginx
## Run
    docker compose up --build
Open http://localhost:8093
## Architecture
```mermaid
flowchart LR
  Browser --> F[Angular + nginx]
  F --> A[Node.js API]
  A --> DB[(MongoDB queue)]
  W1[Go worker 1] --> DB
  W2[Go worker 2] --> DB
```
## Tests
    cd api
    npm ci
    node --test
    cd ../worker
    go test ./...
    cd ../frontend
    npm ci
    npx ng test --watch=false
## Limits
MongoDB is used as a simple queue. There is no login. The page shows the latest 50 jobs.
