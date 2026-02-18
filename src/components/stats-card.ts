import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { themeDefaults } from '../theme.js';
import { glassCard, animations } from '../styles.js';
import { formatNumberFull } from '../utils/format.js';

const ICONS: Record<string, string> = {
  steps: '\u{1F6B6}',
  distance: '\u{1F4CF}',
  energy: '\u{1F525}',
  workouts: '\u{1F3CB}',
  trust: '\u{1F6E1}',
  flights: '\u{1FA9C}',
};

@customElement('stephub-stats-card')
export class StepHubStatsCard extends LitElement {
  static styles = [
    themeDefaults,
    glassCard,
    animations,
    css`
      :host {
        display: block;
      }

      .card {
        display: flex;
        align-items: center;
        gap: 14px;
        min-width: 180px;
        animation: stephub-fade-in 0.3s ease-out;
      }

      .icon {
        font-size: 28px;
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        background: rgba(0, 188, 212, 0.1);
      }

      .content {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }

      .label {
        font-size: 12px;
        color: var(--stephub-text-secondary);
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .value-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
      }

      .value {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.2;
      }

      .delta {
        font-size: 13px;
        font-weight: 600;
      }

      .delta.positive {
        color: var(--stephub-color-success);
      }

      .delta.negative {
        color: var(--stephub-color-error);
      }
    `,
  ];

  @property({ type: String }) label = '';
  @property({ type: String }) value = '0';
  @property({ type: String }) delta = '';
  @property({ type: String }) icon = 'steps';

  render() {
    const numValue = parseInt(this.value.replace(/\D/g, ''), 10);
    const displayValue = isNaN(numValue) ? this.value : formatNumberFull(numValue);
    const iconEmoji = ICONS[this.icon] || this.icon;
    const isPositive = this.delta.startsWith('+');
    const isNegative = this.delta.startsWith('-');

    return html`
      <div class="glass-card card">
        <div class="icon">${iconEmoji}</div>
        <div class="content">
          <span class="label">${this.label}</span>
          <div class="value-row">
            <span class="value">${displayValue}</span>
            ${this.delta
              ? html`<span class="delta ${isPositive ? 'positive' : isNegative ? 'negative' : ''}">${this.delta}</span>`
              : ''}
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-stats-card': StepHubStatsCard;
  }
}
