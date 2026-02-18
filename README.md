# @stephub/ui-kit

Web Components UI SDK for **StepHub Protocol** — embed fitness data widgets in any framework (React, Vue, Svelte, vanilla HTML).

Built with [Lit](https://lit.dev/) (~5KB), framework-agnostic, Shadow DOM isolated.

## Install

```bash
npm install @stephub/ui-kit
```

## Quick Start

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

<!-- Connect button (full flow) -->
<stephub-connect-button
  client-id="your_app_id"
  client-secret="your_secret"
  user-id="telegram_12345"
  permissions="READ_STEPS,READ_TRUST_TIER"
></stephub-connect-button>
```

## Components

### `<stephub-connect-button>`

Full connection flow: click → QR/code modal → polling → connected.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `client-id` | string | — | Partner app ID |
| `client-secret` | string | — | Partner secret |
| `api-url` | string | `https://api.stephubprotocol.xyz` | API base URL |
| `user-id` | string | — | External user ID |
| `permissions` | string | `READ_STEPS,READ_TRUST_TIER` | Comma-separated scopes |
| `label` | string | `Connect StepHub` | Button text |

**Events:** `stephub-connected`, `stephub-error`, `stephub-expired`

### `<stephub-connect-modal>`

QR code modal with countdown timer. Usually managed by `<stephub-connect-button>`.

| Attribute | Type | Description |
|-----------|------|-------------|
| `connection-code` | string | 6-char code |
| `qr-data` | string | Base64 QR image |
| `deeplink` | string | App deeplink URL |
| `expires-at` | string | ISO 8601 expiration |
| `status` | `pending\|authorized\|expired` | Current status |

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

Auto-fetching SVG bar chart for daily activity.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `client-id` | string | — | Partner app ID |
| `client-secret` | string | — | Partner secret |
| `api-url` | string | `https://api.stephubprotocol.xyz` | API base URL |
| `user-id` | string | — | External user ID |
| `days` | number | `7` | Number of days |
| `metric` | `steps\|distance\|activeKcal\|flights` | `steps` | Metric to display |
| `data` | `DailyStatDay[]` | — | Direct data injection (skips fetch) |

### `<stephub-workout-list>`

Auto-fetching list of recent workouts.

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `client-id` | string | — | Partner app ID |
| `client-secret` | string | — | Partner secret |
| `api-url` | string | — | API base URL |
| `user-id` | string | — | External user ID |
| `limit` | number | `5` | Max workouts to show |
| `workouts` | `WorkoutEntry[]` | — | Direct data injection |

### `<stephub-attestation-flow>`

Multi-step on-chain attestation UI (prepare → sign → confirm).

| Attribute | Type | Description |
|-----------|------|-------------|
| `client-id` | string | Partner app ID |
| `client-secret` | string | Partner secret |
| `api-url` | string | API base URL |
| `user-id` | string | External user ID |

**Events:** `stephub-attestation-prepared`, `stephub-attestation-confirmed`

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
  .addEventListener('stephub-connected', (e) => {
    console.log('Connected!', e.detail.userId);
  });
```

## License

MIT
