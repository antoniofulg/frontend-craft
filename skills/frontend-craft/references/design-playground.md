# In-project design playground (mini design tool)

Read when setting up, standardizing, or extending a persistent dev-only design
playground inside a project so humans and agents can explore, compare viewports,
annotate real components, and hand off changes consistently. This reference
extends [prototyping with production components](reuse-consistency.md#prototype-with-production-components)
and [top-level state review](reuse-consistency.md#review-states-top-level).

## Discover or establish one canonical playground

Before creating any preview harness or prototype UI, search the repository for
an existing playground or preview tool (`AGENTS.md`, `CLAUDE.md`,
`design-playground.json`, `/__playground`, `/playground`, `/design`, Storybook,
Ladle, Histoire, Cosmos).

- **If one already exists:** register the new screen or component there. Never
  create a second competing shell, standalone HTML viewer, or parallel route.
- **If none exists and the user wants one:** bootstrap one lightweight,
  dev-only playground inside the project's existing dev server and stack, then
  record its canonical entrypoint in the project's agent instructions (with
  approval if outside the requested setup):
  - Registry path (e.g., `src/playground/registry.ts`)
  - Workbench URL (e.g., `/__playground`)
  - Fullscreen Canvas URL (e.g., `/__playground/canvas`)
  - Rule: all agents add prototypes and states to this registry instead of
    building ad-hoc harnesses.

## Keep both modes over one registry (dual-mode architecture)

Do not choose between a sidebar workbench and a floating fullscreen selector—run
**both views over the exact same registry and URL state contract**:

| Mode | URL pattern | Chrome | Use when | Trade-off |
| --- | --- | --- | --- | --- |
| **Workbench** (shell + viewport presets) | `/__playground?proto=<id>&state=<id>&vp=mobile&theme=dark&locale=en` | Collapsible sidebar catalog, search, state picker, viewport presets (`Mobile 390`, `Tablet 768`, `Desktop 1440`, `Full`), theme, locale, action log, **Copy handoff link**, and **Open fullscreen / Annotate** | Browsing multiple prototypes, rapidly checking Mobile/Tablet/Desktop, comparing states, inspecting callback payloads | Sidebar consumes window width; browser element annotators often cannot target elements inside an `<iframe>` |
| **Fullscreen / Top-level** (canvas + floating dock) | `/__playground/canvas?proto=<id>&state=<id>&theme=dark&locale=en` | Zero pinned bars; 100% real viewport + draggable [`review-dock.js`](../scripts/review-dock.js) bubble | True full-viewport feel (`100dvh`, `sticky`, modals, real resize/device emulation), element-level browser annotations (Orca, etc.), `ui-craft-probe.js`, clean handoff links | Requires resizing the window or device emulation to test narrow widths (never fake width with a shrinking wrapper top-level) |

### How the two modes bridge with zero duplication

1. **One rendering route:** `/__playground/canvas` mounts the registered
   production component inside `<PlaygroundProviders>` for the URL's
   `proto`, `state`, `step`, `theme`, and `locale`.
2. **Workbench embeds Canvas honestly:** `/__playground` renders an `<iframe>`
   pointing to `/__playground/canvas?...` sized to the selected preset
   (`390px`, `768px`, `1440px`, or `100%`). Because it is a real iframe, CSS
   media queries, container queries, and viewport units evaluate honestly for
   Mobile and Tablet presets inside a desktop window.
3. **Auto-switching floating dock:** [`review-dock.js`](../scripts/review-dock.js)
   already checks `window.self !== window.top` and stays inactive inside the
   Workbench iframe—so controls are never duplicated. When the reviewer clicks
   **Open fullscreen / Annotate**, the exact `/__playground/canvas?...` URL opens
   top-level and `review-dock.js` activates automatically, including a
   **Workbench** return link (`workbenchUrl`) carrying the current state back.
4. **URL as the single source of truth:** both modes read and write the same
   query parameters (`proto`, `state`, `step`, `theme`, `locale`, and `dir`
   when testing RTL; Workbench adds `vp`). Any copied link reproduces the exact
   screen for another person or agent.
5. **Decoupled `dir` for RTL audits:** keep the Workbench shell's own `dir`
   independent from the Canvas `dir` under test (applying the inspected `dir`
   only inside the Canvas iframe/document) so auditing RTL components flips the
   component honestly without inverting or disrupting the reviewer's sidebar
   and toolbar.

## Make declared states actually work

Playgrounds fail when states are static HTML copies or break on missing app
context. Build the harness around three seams:

### 1. Typed registry bound to real components

Keep one central registry (`src/playground/registry.ts` or equivalent) importing
real production views—never duplicated markup:

```ts
export type PlaygroundState<P = Record<string, unknown>> = {
  id: string;
  title: string;
  note?: string;
  props: P;
  fixture?: Record<string, unknown>; // query cache / store seed
};

export type PlaygroundEntry = {
  id: string;
  title: string;
  group: string;
  Component: ComponentType<any>;
  states: PlaygroundState[];
  story?: { title: string; steps: { state: string; via?: string; text?: string; evaluate?: string }[] };
  themes?: string[];
  locales?: string[];
  defaultViewport?: 'mobile' | 'tablet' | 'desktop' | 'full';
};
```

- If a production screen couples rendering directly to API fetches, auth stores,
  or OS menus, split a pure view from its container without changing production
  behavior or entry points (see [render in isolation](reuse-consistency.md#prototype-with-production-components)).
- Keep typed fixtures beside the owning module and share them with tests or
  stories—never copy stale JSON into the playground folder.

### 2. Deterministic `<PlaygroundProviders>` seam

Wrap the rendered component in one shared provider shell that supplies every
ambient dependency deterministically:

- **In-memory router & state store:** seed from `state.fixture` so navigation
  and store reads work offline without hitting real routes or persisted user
  sessions.
- **Zero live network calls:** intercept or stub API clients/fetch inside the
  playground and fail loudly if a prototype triggers an unmocked network request.
- **Controlled async & time:** provide optional simulated latency/error toggles
  for interactive submit/retry states, and stable fixture dates so states do not
  drift across days.
- **Instrumented callbacks:** default callbacks to inert loggers that record
  triggered actions (`onSubmit`, `onDelete`, `onSelect`) into the Workbench's
  collapsible action log, and advance flow stories via `ReviewDock.goTo(stateId)`
  (or `postMessage` when inside the Workbench iframe) when a real control leads
  to another declared state.

### 3. Standard state coverage & production exclusion

- Cover the real behavioral edges, not just the happy path: `default`
  (populated), `empty`, `loading`, `error` (recoverable), `long-content`
  (wrapping/truncation/second locale), and `permission-denied` or `disabled`
  when applicable.
- Keep `forced-state` helper classes (`.is-hover`, `.is-focus`) strictly inside
  playground CSS; never ship them to production.
- **Production build gate:** mount playground routes only behind a dead-code-eliminated
  dev guard (e.g., `import.meta.env.DEV` or a dev-only entry) and verify the
  production bundle contains no playground modules, registry entries, or
  fixtures.

## Standardize handoffs and annotations

Use one repeatable loop so reviews stay fast and unambiguous:

1. **Explore in Workbench** (`/__playground`): switch `Mobile 390 / Tablet 768 / Desktop 1440`,
   themes, locales, and states to spot layout or flow problems.
2. **Pin & annotate in Fullscreen Top-Level** (`/__playground/canvas?...`):
   click **Open fullscreen / Annotate** so the DOM is unframed, pin exact
   elements with the browser annotator (or copy the exact URL + state), and run
   [`ui-craft-probe.js`](../scripts/ui-craft-probe.js) on dynamic states.
3. **Apply fixes in the real owning component:** never patch only the playground
   wrapper to hide a component bug. Re-verify affected states in both Canvas and
   Workbench, then answer every annotation item per
   [apply batched annotations](reuse-consistency.md#review-states-top-level).

## Verify the playground itself (zero dead states)

Before delivering a new playground or newly registered prototype states, run a
quick automated smoke pass over the registry (or live browser check):

- Every declared `{ proto, state }` opens cleanly via URL with zero console
  errors, zero uncaught exceptions, and zero real network requests.
- Switching `Mobile 390`, `Tablet 768`, `Desktop 1440`, `theme`, `locale` and
  `dir` updates the rendered Canvas live without stale state, duplicate
  controls or flipping the Workbench shell's own chrome during RTL inspection.
- Opening `/__playground/canvas?...` top-level activates `review-dock.js`,
  preserves `state`/`theme`/`locale`, and returns cleanly via `workbenchUrl`.
- Production build succeeds and excludes playground code.
