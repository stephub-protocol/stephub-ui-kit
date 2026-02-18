import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { themeDefaults } from '../theme.js';
import { glassCard, animations } from '../styles.js';
import { formatNumber, formatDateShort } from '../utils/format.js';

export interface DailyChartDay {
  date: string;
  steps: number;
  distance: number;
  activeKcal: number;
  flights: number;
}

@customElement('stephub-daily-chart')
export class StepHubDailyChart extends LitElement {
  static styles = [
    themeDefaults,
    glassCard,
    animations,
    css`
      :host {
        display: block;
      }

      .chart-container {
        animation: stephub-fade-in 0.3s ease-out;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }

      .title {
        font-size: 14px;
        font-weight: 600;
      }

      .metric-label {
        font-size: 12px;
        color: var(--stephub-text-secondary);
        text-transform: capitalize;
      }

      .bars {
        display: flex;
        align-items: flex-end;
        gap: 6px;
        height: 140px;
        padding-bottom: 24px;
        position: relative;
      }

      .bar-wrapper {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        height: 100%;
        justify-content: flex-end;
        position: relative;
      }

      .bar {
        width: 100%;
        max-width: 40px;
        min-height: 4px;
        border-radius: 4px 4px 0 0;
        background: var(--stephub-color-primary);
        transition: height 0.5s ease-out, opacity 0.2s;
        opacity: 0.8;
        cursor: pointer;
        position: relative;
      }

      .bar:hover {
        opacity: 1;
      }

      .bar-label {
        font-size: 10px;
        color: var(--stephub-text-muted);
        position: absolute;
        bottom: -20px;
        white-space: nowrap;
      }

      .tooltip {
        position: absolute;
        top: -28px;
        background: var(--stephub-bg-surface);
        border: 1px solid var(--stephub-border);
        border-radius: 6px;
        padding: 3px 8px;
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        z-index: 10;
      }

      .empty {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 140px;
        color: var(--stephub-text-muted);
        font-size: 13px;
      }
    `,
  ];

  /** Array of daily stat objects to display */
  @property({ type: Array }) data: DailyChartDay[] = [];

  /** Which metric to render bars for */
  @property({ type: String }) metric: 'steps' | 'distance' | 'activeKcal' | 'flights' = 'steps';

  @state() private _hoveredIdx = -1;

  private _getMetricValue(day: DailyChartDay): number {
    return (day as unknown as Record<string, number>)[this.metric] ?? 0;
  }

  render() {
    if (!this.data.length) {
      return html`<div class="glass-card chart-container"><div class="empty">No data</div></div>`;
    }

    const values = this.data.map((d) => this._getMetricValue(d));
    const max = Math.max(...values, 1);

    return html`
      <div class="glass-card chart-container">
        <div class="header">
          <span class="title">Daily Activity</span>
          <span class="metric-label">${this.metric}</span>
        </div>
        <div class="bars">
          ${this.data.map((day, i) => {
            const val = values[i];
            const height = Math.max((val / max) * 120, 4);
            return html`
              <div class="bar-wrapper"
                @mouseenter="${() => { this._hoveredIdx = i; }}"
                @mouseleave="${() => { this._hoveredIdx = -1; }}"
              >
                ${this._hoveredIdx === i
                  ? html`<div class="tooltip">${formatNumber(val)}</div>`
                  : nothing}
                <div class="bar" style="height: ${height}px;"></div>
                <span class="bar-label">${formatDateShort(day.date)}</span>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-daily-chart': StepHubDailyChart;
  }
}
