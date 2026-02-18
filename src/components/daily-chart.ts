import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { StepHubClient, type DailyStatDay } from '@stephub/partner-sdk';
import { themeDefaults } from '../theme.js';
import { glassCard, animations } from '../styles.js';
import { formatNumber, formatDateShort } from '../utils/format.js';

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

      .loading {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 140px;
        color: var(--stephub-text-muted);
        font-size: 13px;
      }

      .error {
        color: var(--stephub-color-error);
        font-size: 13px;
        text-align: center;
        padding: 20px 0;
      }
    `,
  ];

  @property({ type: String, attribute: 'client-id' }) clientId = '';
  @property({ type: String, attribute: 'client-secret' }) clientSecret = '';
  @property({ type: String, attribute: 'api-url' }) apiUrl = 'https://api.stephubprotocol.xyz';
  @property({ type: String, attribute: 'user-id' }) userId = '';
  @property({ type: Number }) days = 7;
  @property({ type: String }) metric: 'steps' | 'distance' | 'activeKcal' | 'flights' = 'steps';

  // Allow direct data injection
  @property({ type: Array }) data?: DailyStatDay[];

  @state() private _days: DailyStatDay[] = [];
  @state() private _loading = false;
  @state() private _error = '';
  @state() private _hoveredIdx = -1;

  private _client: StepHubClient | null = null;

  connectedCallback() {
    super.connectedCallback();
    if (this.data) {
      this._days = this.data;
    } else if (this.clientId && this.userId) {
      this._fetchData();
    }
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('data') && this.data) {
      this._days = this.data;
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
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - this.days + 1);

      const result = await this._client.getDailyStats(this.userId, {
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
      });
      this._days = result.days;
    } catch (err) {
      this._error = err instanceof Error ? err.message : 'Failed to load data';
    } finally {
      this._loading = false;
    }
  }

  private _getMetricValue(day: DailyStatDay): number {
    return (day as unknown as Record<string, number>)[this.metric] ?? 0;
  }

  render() {
    if (this._loading) {
      return html`<div class="glass-card chart-container"><div class="loading">Loading...</div></div>`;
    }
    if (this._error) {
      return html`<div class="glass-card chart-container"><div class="error">${this._error}</div></div>`;
    }
    if (!this._days.length) {
      return html`<div class="glass-card chart-container"><div class="loading">No data</div></div>`;
    }

    const values = this._days.map((d) => this._getMetricValue(d));
    const max = Math.max(...values, 1);

    return html`
      <div class="glass-card chart-container">
        <div class="header">
          <span class="title">Daily Activity</span>
          <span class="metric-label">${this.metric}</span>
        </div>
        <div class="bars">
          ${this._days.map((day, i) => {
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
