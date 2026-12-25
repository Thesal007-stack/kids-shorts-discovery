# CI/CD

GitHub Actions workflows in [`.github/workflows/`](../.github/workflows/).

## CI (`ci.yml`)

Runs on **push** and **pull requests** to `main` and `develop`.

| Step    | Command                          |
| ------- | -------------------------------- |
| Install | `pnpm install --frozen-lockfile` |
| Lint    | `pnpm run lint`                  |
| Format  | `pnpm run format:check`          |
| Types   | `pnpm run typecheck`             |
| Build   | `pnpm run build`                 |

Local equivalent: `pnpm run ci` (from repo root).

## Docker (`docker.yml`)

Runs on **PRs** and **pushes** to `main`.

- Builds `docker/Dockerfile.api` and `docker/Dockerfile.web` (with GHA cache)
- Confirms **ffmpeg/ffprobe** in the API image
- Smoke-tests API against job **Postgres** and **Redis** service containers (migrations + `/api/v1/health`)

## CD (`cd.yml`)

Publishes images to **GitHub Container Registry** (`ghcr.io`):

- **Automatic:** push a semver tag `v*.*.*` (e.g. `v0.1.0`)
- **Manual:** Actions → CD → Run workflow

Images:

- `ghcr.io/<owner>/<repo>/api:<tag>`
- `ghcr.io/<owner>/<repo>/web:<tag>`

**One-time repo setup:** Settings → Actions → General → Workflow permissions → **Read and write**.

Pull (after making the package public or authenticating):

```bash
docker pull ghcr.io/<owner>/<repo>/api:latest
```

`NEXT_PUBLIC_API_URL` for the web image is baked at build time (CI uses `http://localhost:5000/api/v1`; override in deploy with a rebuild or your hosting env).
