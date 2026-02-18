// Components — importing auto-registers custom elements via @customElement decorator
export { StepHubConnectButton } from './components/connect-button.js';
export { StepHubConnectModal } from './components/connect-modal.js';
export { StepHubTrustBadge } from './components/trust-badge.js';
export { StepHubStepCounter } from './components/step-counter.js';
export { StepHubStatsCard } from './components/stats-card.js';
export { StepHubDailyChart } from './components/daily-chart.js';
export { StepHubWorkoutList } from './components/workout-list.js';
export { StepHubAttestationFlow } from './components/attestation-flow.js';

// Component types
export type { DailyChartDay } from './components/daily-chart.js';
export type { WorkoutItem } from './components/workout-list.js';
export type { AttestationData, AttestationResult } from './components/attestation-flow.js';

// Theme & Styles
export { TIER_COLORS, TIER_EMOJI, TIER_ORDER, themeDefaults } from './theme.js';
export type { TrustTier } from './theme.js';
export { glassCard, animations, buttonStyles, typography } from './styles.js';

// Utils
export { formatNumber, formatNumberFull, formatDuration, formatDistance, formatDate, formatCountdown, formatEnergy } from './utils/format.js';
export { generateQR } from './utils/qr.js';
