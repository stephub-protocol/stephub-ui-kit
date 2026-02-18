import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { themeDefaults, TIER_COLORS, type TrustTier } from '../theme.js';
import { glassCard, animations } from '../styles.js';
import { formatDuration, formatDistance, formatEnergy, formatDate } from '../utils/format.js';

export interface WorkoutItem {
  type: string;
  startTime: string;
  endTime: string;
  duration: number;
  distance: number;
  energy: number;
  tier: string;
}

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

      .empty {
        text-align: center;
        padding: 24px 0;
        font-size: 13px;
        color: var(--stephub-text-muted);
      }
    `,
  ];

  /** Array of workout entries to display */
  @property({ type: Array }) workouts: WorkoutItem[] = [];

  private _renderWorkout(w: WorkoutItem) {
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
    if (!this.workouts.length) {
      return html`<div class="glass-card container"><div class="empty">No workouts yet</div></div>`;
    }

    return html`
      <div class="glass-card container">
        <div class="header">Recent Workouts</div>
        ${this.workouts.map((w) => this._renderWorkout(w))}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-workout-list': StepHubWorkoutList;
  }
}
