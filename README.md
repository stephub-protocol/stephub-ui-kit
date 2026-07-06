# @stephub/ui-kit

Web Components UI kit for **StepHub Protocol** — embed fitness data widgets in any framework (React, Vue, Svelte, vanilla HTML).

Built with [Lit](https://lit.dev/), framework-agnostic, Shadow DOM isolated.

**Pure presentation** — components only render data you pass via attributes/properties. No API calls, no secrets on the frontend. Your backend fetches data from the StepHub API (e.g. with `@stephub/partner-sdk`), then passes it to these components.

## Status

> **Not published to npm.** `npm install @stephub/ui-kit` does **not** work — there is no
> such package in the public registry. Development has been frozen since 2026-02-18.
> To use the kit, build it from source or vendor the `src/` directory into your project.

### Naming caveat

The name `@stephub/ui-kit` is also used by **private React** workspace packages inside
StepHub monorepos (e.g. `packages/ui-kit` in the core monorepo and in
`stephub-miniapps`, exporting `Button`/`StatCard`/`TierBadge`). Those are different,
unrelated packages that happen to share the name. This repository is the standalone
Lit Web Components kit.

## Installation (from source)

```bash
git clone https://github.com/stephub-protocol/stephub-ui-kit
cd stephub-ui-kit
npm install
npm run build   # tsup → dist/index.js (CJS), dist/index.mjs (ESM), dist/index.d.ts
```

Then consume `dist/` directly (e.g. via a `file:` dependency or by copying it), or
vendor `src/` into a TypeScript project that has `lit` (^3.1.0) installed — `lit` is the
only runtime dependency. Requires Node.js >= 18 to build.

## Quick Start

Once the package is built and resolvable in your project (see Installation above):

```html
<script type="module">
  import '@stephub/ui-kit';
</script>

<!-- Trust badge -->
<stephub-trust-badge tier="GOLD" size="md" score="85"></stephub-trust-badge>

<!-- Step counter with progress ring -->
<stephub-step-counter value="7500" goal="10000" animated></stephub-step-counter>

<!-- Stats card -->
<stephub-stats-card label="Weekly Steps" value="84521" delta="+12%" icon="steps"></stephub-stats-card>
```

### Data flow

```
Your backend ──(@stephub/partner-sdk)──→ StepHub API
     │
     ↓  (your own API / props)
Your frontend
     │
     ↓  (attributes / properties)
<stephub-*> components
```

## Components

Importing the package (or any component module) auto-registers the custom elements via
the `@customElement` decorator. The kit ships 8 components:
`<stephub-connect-button>`, `<stephub-connect-modal>`, `<stephub-trust-badge>`,
`<stephub-step-counter>`, `<stephub-stats-card>`, `<stephub-daily-chart>`,
`<stephub-workout-list>`, `<stephub-attestation-flow>`.

### `<stephub-connect-button>`

Styled button with built-in connect modal. State controlled externally.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `label` | string | `Connect StepHub` | Button text |
| `state` | `idle\|connecting\|waiting\|connected\|error` | `idle` | Button state |
| `show-modal` | boolean | `false` | Show connect modal |
| `connection-code` | string | — | 6-char code for modal |
| `qr-data` | string | — | Base64 QR image for modal |
| `deeplink` | string | — | App deeplink URL |
| `expires-at` | string | — | ISO 8601 expiration |
| `modal-status` | `pending\|authorized\|expired` | `pending` | Modal status |

**Events:** `stephub-connect-click`, `stephub-modal-close`

```js
const btn = document.querySelector('stephub-connect-button');

btn.addEventListener('stephub-connect-click', async () => {
  btn.state = 'connecting';
  const { connectionCode, qrCode, deeplink, expiresAt } = await fetch('/api/stephub/connect').then(r => r.json());
  btn.connectionCode = connectionCode;
  btn.qrData = qrCode;
  btn.deeplink = deeplink;
  btn.expiresAt = expiresAt;
  btn.showModal = true;
  btn.state = 'waiting';
  // poll your backend for status...
});
```

### `<stephub-connect-modal>`

QR code modal with countdown timer. Usually managed by `<stephub-connect-button>`.

| Attribute | Type | Description |
|-----------|------|-------------|
| `connection-code` | string | 6-char code |
| `qr-data` | string | Base64 QR image |
| `deeplink` | string | App deeplink URL |
| `expires-at` | string | ISO 8601 expiration |
| `status` | `pending\|authorized\|expired` | Current status |

**Events:** `stephub-close`, `stephub-expired`

### `<stephub-trust-badge>`

Displays user's trust tier with emoji and color.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `tier` | `DIAMOND\|GOLD\|SILVER\|BRONZE\|WOOD` | `SILVER` | Trust tier |
| `size` | `sm\|md\|lg` | `md` | Badge size |
| `score` | number | — | Optional trust score |

### `<stephub-step-counter>`

Animated SVG progress ring with step count.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `value` | number | `0` | Current steps |
| `goal` | number | `10000` | Step goal |
| `animated` | boolean | `false` | Animate count-up |

### `<stephub-stats-card>`

Glassmorphism card with icon, value, and delta indicator.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `label` | string | — | Stat label |
| `value` | string | `0` | Stat value |
| `delta` | string | — | Change indicator (e.g. `+12%`) |
| `icon` | string | `steps` | Icon key: `steps`, `distance`, `energy`, `workouts`, `trust`, `flights` |

### `<stephub-daily-chart>`

SVG bar chart for daily activity. Pass data via `.data` property.

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `data` | `DailyChartDay[]` | `[]` | Array of `{ date, steps, distance, activeKcal, flights }` |
| `metric` | `steps\|distance\|activeKcal\|flights` | `steps` | Which metric to chart |

```js
const chart = document.querySelector('stephub-daily-chart');
chart.data = await fetch('/api/stephub/daily-stats').then(r => r.json());
```

### `<stephub-workout-list>`

List of recent workouts. Pass data via `.workouts` property.

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `workouts` | `WorkoutItem[]` | `[]` | Array of `{ type, startTime, endTime, duration, distance, energy, tier }` |

```js
const list = document.querySelector('stephub-workout-list');
list.workouts = await fetch('/api/stephub/workouts').then(r => r.json());
```

### `<stephub-attestation-flow>`

Multi-step on-chain attestation UI. State and data controlled externally.

| Attribute/Property | Type | Default | Description |
|--------------------|------|---------|-------------|
| `state` | `idle\|preparing\|ready\|confirming\|done\|error` | `idle` | Flow state |
| `attestation` | `AttestationData` | `null` | Attestation data for "ready" state |
| `result` | `AttestationResult` | `null` | Result for "done" state |
| `error` | string | — | Error message |

**Events:** `stephub-prepare-click`, `stephub-confirm-click` (detail: `{ attestationUid, txHash }`), `stephub-reset-click`

```js
const flow = document.querySelector('stephub-attestation-flow');

flow.addEventListener('stephub-prepare-click', async () => {
  flow.state = 'preparing';
  const data = await fetch('/api/stephub/prepare-attestation').then(r => r.json());
  flow.attestation = data;
  flow.state = 'ready';
});

flow.addEventListener('stephub-confirm-click', async (e) => {
  flow.state = 'confirming';
  const result = await fetch('/api/stephub/confirm-attestation', {
    method: 'POST',
    body: JSON.stringify(e.detail),
  }).then(r => r.json());
  flow.result = result;
  flow.state = 'done';
});
```

## Theming

All components support CSS Custom Properties for customization:

```css
stephub-trust-badge {
  --stephub-font-family: 'Inter', sans-serif;
  --stephub-border-radius: 8px;
  --stephub-bg-surface: #1A1A2E;
  --stephub-color-primary: #00BCD4;
  --stephub-text-primary: #FFFFFF;
  --stephub-text-secondary: #9CA3AF;
}
```

### Available CSS Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `--stephub-font-family` | `'Inter', system-ui, sans-serif` | Font family |
| `--stephub-border-radius` | `12px` | Border radius |
| `--stephub-color-primary` | `#00BCD4` | Primary cyan |
| `--stephub-bg` | `#0A0A1A` | Background |
| `--stephub-bg-surface` | `#1A1A2E` | Card background |
| `--stephub-text-primary` | `#FFFFFF` | Primary text |
| `--stephub-text-secondary` | `#9CA3AF` | Secondary text |
| `--stephub-color-success` | `#4CAF50` | Success color |
| `--stephub-color-error` | `#EF5350` | Error color |

## Events

All events use `CustomEvent` with `bubbles: true, composed: true` (cross Shadow DOM):

```js
document.querySelector('stephub-connect-button')
  .addEventListener('stephub-connect-click', () => {
    // handle connect flow via your backend
  });
```

## JavaScript Exports

Besides registering the custom elements, the entrypoint (`src/index.ts`) exports:

- Component classes: `StepHubConnectButton`, `StepHubConnectModal`, `StepHubTrustBadge`,
  `StepHubStepCounter`, `StepHubStatsCard`, `StepHubDailyChart`, `StepHubWorkoutList`,
  `StepHubAttestationFlow`
- Types: `TrustTier`, `DailyChartDay`, `WorkoutItem`, `AttestationData`, `AttestationResult`
- Theme: `TIER_COLORS`, `TIER_EMOJI`, `TIER_ORDER`, `themeDefaults`
- Shared styles: `glassCard`, `animations`, `buttonStyles`, `typography`
- Utils: `formatNumber`, `formatNumberFull`, `formatDuration`, `formatDistance`,
  `formatDate`, `formatCountdown`, `formatEnergy`, `generateQR`

## License

MIT
