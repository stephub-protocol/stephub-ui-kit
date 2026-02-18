import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { StepHubClient, type WorkoutEntry } from '@stephub/partner-sdk';
import { themeDefaults, TIER_COLORS, TIER_EMOJI, type TrustTier } from '../theme.js';
import { glassCard, animations } from '../styles.js';
import { formatDuration, formatDistance, formatEnergy, formatDate } from '../utils/format.js';

const WORKOUT_ICONS: Record<string, string> = {
  running: '\u{1F3C3}',
  walking: '\u{1F6B6}',
  cycling: '\u{1F6B4}',
  swimming: '\u{1F3CA}',
  hiking: '\u{26F0}',
  yoga: '\u{1F9D8}',
  gym: '\u{1F3CB}',
  default: '\u{1F4AA}',
};

@customElement('stephub-workout-list')
export class StepHubWorkoutList extends LitElement {
  static styles = [
    themeDefaults,
    glassCard,
    animations,
    css`
      :host {
        display: block;
      }

      .container {
        animation: stephub-fade-in 0.3s ease-out;
      }

      .header {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 12px;
      }

      .workout-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-radius: var(--stephub-border-radius-sm);
        border: 1px solid var(--stephub-border);
        margin-bottom: 8px;
        transition: background 0.15s;
      }

      .workout-item:last-child {
        margin-bottom: 0;
      }

      .workout-item:hover {
        background: var(--stephub-bg-surface-hover);
      }

      .workout-icon {
        font-size: 24px;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        background: rgba(0, 188, 212, 0.1);
        flex-shrink: 0;
      }

      .workout-info {
        flex: 1;
        min-width: 0;
      }

      .workout-type {
        font-size: 14px;
        font-weight: 600;
        text-transform: capitalize;
        margin-bottom: 2px;
      }

      .workout-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 12px;
        color: var(--stephub-text-secondary);
      }

      .meta-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }

      .workout-date {
        font-size: 11px;
        color: var(--stephub-text-muted);
        white-space: nowrap;
        flex-shrink: 0;
      }

      .tier-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .loading, .error, .empty {
        text-align: center;
        padding: 24px 0;
        font-size: 13px;
        color: var(--stephub-text-muted);
      }

      .error {
        color: var(--stephub-color-error);
      }
    `,
  ];

  @property({ type: String, attribute: 'client-id' }) clientId = '';
  @property({ type: String, attribute: 'client-secret' }) clientSecret = '';
  @property({ type: String, attribute: 'api-url' }) apiUrl = 'https://api.stephubprotocol.xyz';
  @property({ type: String, attribute: 'user-id' }) userId = '';
  @property({ type: Number }) limit = 5;

  // Direct data injection
  @property({ type: Array }) workouts?: WorkoutEntry[];

  @state() private _workouts: WorkoutEntry[] = [];
  @state() private _loading = false;
  @state() private _error = '';

  private _client: StepHubClient | null = null;

  connectedCallback() {
    super.connectedCallback();
    if (this.workouts) {
      this._workouts = this.workouts;
    } else if (this.clientId && this.userId) {
      this._fetchData();
    }
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('workouts') && this.workouts) {
      this._workouts = this.workouts;
    }
  }

  private async _fetchData() {
    this._loading = true;
    this._error = '';
    try {
      if (!this._client) {
        this._client = new StepHubClient({
          apiUrl: this.apiUrl,
          clientId: this.clientId,
          clientSecret: this.clientSecret,
        });
      }
      const result = await this._client.getWorkoutHistory(this.userId, { limit: this.limit });
      this._workouts = result.workouts;
    } catch (err) {
      this._error = err instanceof Error ? err.message : 'Failed to load workouts';
    } finally {
      this._loading = false;
    }
  }

  private _renderWorkout(w: WorkoutEntry) {
    const icon = WORKOUT_ICONS[w.type?.toLowerCase()] || WORKOUT_ICONS.default;
    const tierColors = TIER_COLORS[w.tier?.toUpperCase() as TrustTier];

    return html`
      <div class="workout-item">
        <div class="workout-icon">${icon}</div>
        <div class="workout-info">
          <div class="workout-type">${w.type}</div>
          <div class="workout-meta">
            <span class="meta-item">\u{23F1} ${formatDuration(w.duration)}</span>
            ${w.distance ? html`<span class="meta-item">\u{1F4CF} ${formatDistance(w.distance)}</span>` : ''}
            ${w.energy ? html`<span class="meta-item">\u{1F525} ${formatEnergy(w.energy)}</span>` : ''}
          </div>
        </div>
        ${tierColors
          ? html`<span class="tier-dot" style="background: ${tierColors.primary};" title="${w.tier}"></span>`
          : ''}
        <span class="workout-date">${formatDate(w.startTime)}</span>
      </div>
    `;
  }

  render() {
    if (this._loading) {
      return html`<div class="glass-card container"><div class="loading">Loading workouts...</div></div>`;
    }
    if (this._error) {
      return html`<div class="glass-card container"><div class="error">${this._error}</div></div>`;
    }
    if (!this._workouts.length) {
      return html`<div class="glass-card container"><div class="empty">No workouts yet</div></div>`;
    }

    return html`
      <div class="glass-card container">
        <div class="header">Recent Workouts</div>
        ${this._workouts.map((w) => this._renderWorkout(w))}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-workout-list': StepHubWorkoutList;
  }
}
