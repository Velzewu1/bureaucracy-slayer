# Bureaucracy Slayer Presentation

Offline, presentation-only microsite for the HackHarvard 2026 judging walkthrough.
It is an isolated frontend and does not import or modify the Bureaucracy Slayer application.

## Start locally

```powershell
cd presentation
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Open <http://127.0.0.1:5174>.

The presentation is isolated from the Bureaucracy Slayer app. Dependency versions match the local `mock-portal` stack (Vite, React, Tailwind).

If `npm.cmd install` hangs or fails against the registry, reuse already-installed packages from the sibling app:

```powershell
New-Item -ItemType Directory -Force node_modules | Out-Null
Copy-Item -Recurse -Force ..\mock-portal\node_modules\* node_modules\
# Ensure TypeScript's Windows native package is present for `tsc`
Copy-Item -Recurse -Force ..\mock-portal\node_modules\@typescript node_modules\@typescript -ErrorAction SilentlyContinue
```

Then run `npm.cmd run typecheck` and `npm.cmd run build` as usual.

## Controls

- `←` / `→` — previous or next section
- `1`–`5` — jump directly to a section
- `F` — toggle fullscreen
- On-screen navigation and fullscreen controls are also available

## Configure the demo link

The Live Demo section opens `http://127.0.0.1:5173` by default.

To use another local URL:

```powershell
Copy-Item .env.example .env
```

Then edit `.env`:

```dotenv
VITE_DEMO_URL=http://127.0.0.1:5173
```

Restart the presentation after changing the environment value.

## Production build

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

The production output is written to `presentation/dist/`. All presentation assets and
dependencies are local; runtime use does not require an internet connection, backend, API key,
or model call.
