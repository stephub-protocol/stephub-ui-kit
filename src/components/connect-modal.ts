import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { themeDefaults } from '../theme.js';
import { glassCard, animations, buttonStyles } from '../styles.js';
import { formatCountdown } from '../utils/format.js';
import { generateQR } from '../utils/qr.js';

@customElement('stephub-connect-modal')
export class StepHubConnectModal extends LitElement {
  static styles = [
    themeDefaults,
    glassCard,
    animations,
    buttonStyles,
    css`
      :host {
        display: block;
      }

      .overlay {
        position: fixed;
        inset: 0;
        background: var(--stephub-bg-overlay);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: stephub-fade-in 0.2s ease-out;
      }

      .modal {
        width: 360px;
        max-width: 90vw;
        max-height: 90vh;
        overflow-y: auto;
        padding: 24px;
        position: relative;
        animation: stephub-scale-in 0.25s ease-out;
      }

      .close-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        background: none;
        border: none;
        color: var(--stephub-text-secondary);
        cursor: pointer;
        font-size: 20px;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        transition: background 0.15s;
      }

      .close-btn:hover {
        background: var(--stephub-bg-surface-hover);
      }

      .title {
        font-size: 18px;
        font-weight: 700;
        margin: 0 0 4px;
        text-align: center;
      }

      .subtitle {
        font-size: 13px;
        color: var(--stephub-text-secondary);
        text-align: center;
        margin-bottom: 20px;
      }

      .qr-container {
        display: flex;
        justify-content: center;
        margin-bottom: 16px;
      }

      .qr-container svg {
        border-radius: 12px;
      }

      .code-section {
        text-align: center;
        margin-bottom: 16px;
      }

      .code-label {
        font-size: 12px;
        color: var(--stephub-text-secondary);
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .code {
        font-size: 32px;
        font-weight: 800;
        letter-spacing: 6px;
        color: var(--stephub-color-primary-light);
        font-family: monospace;
      }

      .timer {
        text-align: center;
        font-size: 13px;
        color: var(--stephub-text-muted);
        margin-bottom: 16px;
      }

      .timer .time {
        font-weight: 600;
        color: var(--stephub-text-secondary);
      }

      .deeplink-btn {
        width: 100%;
        justify-content: center;
        margin-bottom: 8px;
      }

      .status-authorized {
        text-align: center;
        padding: 20px 0;
      }

      .status-authorized .check {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }

      .status-authorized .msg {
        color: var(--stephub-color-success);
        font-weight: 600;
        font-size: 16px;
      }

      .status-expired {
        text-align: center;
        padding: 20px 0;
        color: var(--stephub-color-error);
      }

      .status-expired .icon {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }
    `,
  ];

  @property({ type: String, attribute: 'connection-code' }) connectionCode = '';
  @property({ type: String, attribute: 'qr-data' }) qrData = '';
  @property({ type: String }) deeplink = '';
  @property({ type: String, attribute: 'expires-at' }) expiresAt = '';
  @property({ type: String }) status: 'pending' | 'authorized' | 'expired' = 'pending';

  @state() private _countdown = '';
  private _timer = 0;

  connectedCallback() {
    super.connectedCallback();
    this._startTimer();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('status') && this.status !== 'pending') {
      clearInterval(this._timer);
    }
  }

  private _startTimer() {
    this._updateCountdown();
    this._timer = window.setInterval(() => this._updateCountdown(), 1000);
  }

  private _updateCountdown() {
    if (!this.expiresAt) return;
    const diff = new Date(this.expiresAt).getTime() - Date.now();
    if (diff <= 0) {
      this._countdown = '0:00';
      this.status = 'expired';
      clearInterval(this._timer);
      this.dispatchEvent(new CustomEvent('stephub-expired', { bubbles: true, composed: true }));
      return;
    }
    this._countdown = formatCountdown(this.expiresAt);
  }

  private _close() {
    this.dispatchEvent(new CustomEvent('stephub-close', { bubbles: true, composed: true }));
  }

  private _renderQR() {
    if (this.qrData) {
      return html`<img src="${this.qrData}" width="180" height="180" alt="QR Code" style="border-radius:12px;" />`;
    }
    if (this.connectionCode) {
      const svg = generateQR(this.deeplink || this.connectionCode, 3, 8);
      return html`<div .innerHTML="${svg}"></div>`;
    }
    return nothing;
  }

  render() {
    return html`
      <div class="overlay" @click="${(e: Event) => { if (e.target === e.currentTarget) this._close(); }}">
        <div class="glass-card modal">
          <button class="close-btn" @click="${this._close}">&times;</button>

          ${this.status === 'authorized'
            ? html`
                <div class="status-authorized">
                  <span class="check">\u2705</span>
                  <span class="msg">Connected!</span>
                </div>
              `
            : this.status === 'expired'
              ? html`
                  <div class="status-expired">
                    <span class="icon">\u23F0</span>
                    <span>Connection expired</span>
                  </div>
                `
              : html`
                  <h3 class="title">Connect StepHub</h3>
                  <p class="subtitle">Scan QR code or enter code in StepHub app</p>

                  <div class="qr-container">${this._renderQR()}</div>

                  <div class="code-section">
                    <div class="code-label">Connection Code</div>
                    <div class="code">${this.connectionCode}</div>
                  </div>

                  <div class="timer">
                    Expires in <span class="time">${this._countdown}</span>
                  </div>

                  ${this.deeplink
                    ? html`
                        <a href="${this.deeplink}" class="btn btn-primary deeplink-btn" style="text-decoration:none;">
                          Open in App
                        </a>
                      `
                    : nothing}
                `}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-connect-modal': StepHubConnectModal;
  }
}
