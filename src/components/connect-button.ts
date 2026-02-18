import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { StepHubClient } from '@stephub/partner-sdk';
import { themeDefaults } from '../theme.js';
import { buttonStyles, animations, spinnerStyles } from '../styles.js';
import type { Scope } from '@stephub/partner-sdk';
import './connect-modal.js';

type ButtonState = 'idle' | 'connecting' | 'waiting' | 'connected' | 'error';

@customElement('stephub-connect-button')
export class StepHubConnectButton extends LitElement {
  static styles = [
    themeDefaults,
    buttonStyles,
    animations,
    spinnerStyles,
    css`
      :host {
        display: inline-flex;
      }

      .connect-btn {
        font-size: 15px;
        padding: 12px 24px;
      }

      .connected {
        background: var(--stephub-color-success);
      }

      .error-state {
        background: var(--stephub-color-error);
      }
    `,
  ];

  @property({ type: String, attribute: 'client-id' }) clientId = '';
  @property({ type: String, attribute: 'client-secret' }) clientSecret = '';
  @property({ type: String, attribute: 'api-url' }) apiUrl = 'https://api.stephubprotocol.xyz';
  @property({ type: String, attribute: 'user-id' }) userId = '';
  @property({ type: String }) permissions = 'READ_STEPS,READ_TRUST_TIER';
  @property({ type: String }) theme: 'dark' | 'light' = 'dark';
  @property({ type: String }) label = 'Connect StepHub';

  @state() private _state: ButtonState = 'idle';
  @state() private _showModal = false;
  @state() private _connectionCode = '';
  @state() private _deeplink = '';
  @state() private _qrData = '';
  @state() private _expiresAt = '';
  @state() private _modalStatus: 'pending' | 'authorized' | 'expired' = 'pending';
  @state() private _errorMsg = '';

  private _client: StepHubClient | null = null;

  private _getClient(): StepHubClient {
    if (!this._client) {
      this._client = new StepHubClient({
        apiUrl: this.apiUrl,
        clientId: this.clientId,
        clientSecret: this.clientSecret,
      });
    }
    return this._client;
  }

  private async _connect() {
    if (this._state === 'connecting' || this._state === 'waiting') return;

    this._state = 'connecting';
    this._errorMsg = '';

    try {
      const client = this._getClient();
      const scopes = this.permissions.split(',').map((s) => s.trim()) as Scope[];
      const result = await client.requestConnection(this.userId, scopes);

      this._connectionCode = result.connectionCode;
      this._deeplink = result.deeplink;
      this._qrData = result.qrCode;
      this._expiresAt = result.expiresAt;
      this._modalStatus = 'pending';
      this._showModal = true;
      this._state = 'waiting';

      // Poll for connection
      const status = await client.waitForConnection(result.requestId);

      if (status.status === 'authorized') {
        this._state = 'connected';
        this._modalStatus = 'authorized';
        this.dispatchEvent(
          new CustomEvent('stephub-connected', {
            bubbles: true,
            composed: true,
            detail: { userId: status.userId, connectedAt: status.connectedAt },
          }),
        );
        setTimeout(() => {
          this._showModal = false;
        }, 1500);
      } else if (status.status === 'expired') {
        this._state = 'idle';
        this._modalStatus = 'expired';
        this.dispatchEvent(new CustomEvent('stephub-expired', { bubbles: true, composed: true }));
      } else if (status.status === 'rejected') {
        this._state = 'error';
        this._errorMsg = status.rejectedMessage || 'Connection rejected';
        this._showModal = false;
        this.dispatchEvent(
          new CustomEvent('stephub-error', {
            bubbles: true,
            composed: true,
            detail: { error: this._errorMsg },
          }),
        );
      }
    } catch (err) {
      this._state = 'error';
      this._errorMsg = err instanceof Error ? err.message : 'Connection failed';
      this._showModal = false;
      this.dispatchEvent(
        new CustomEvent('stephub-error', {
          bubbles: true,
          composed: true,
          detail: { error: this._errorMsg },
        }),
      );
    }
  }

  private _onModalClose() {
    this._showModal = false;
    if (this._state === 'waiting') {
      this._state = 'idle';
    }
  }

  private _onModalExpired() {
    this._modalStatus = 'expired';
    this._state = 'idle';
  }

  render() {
    const isDisabled = this._state === 'connecting' || this._state === 'waiting';

    return html`
      <button
        class="btn btn-primary connect-btn
          ${this._state === 'connected' ? 'connected' : ''}
          ${this._state === 'error' ? 'error-state' : ''}"
        ?disabled="${isDisabled}"
        @click="${this._connect}"
      >
        ${this._state === 'connecting'
          ? html`<span class="spinner"></span> Connecting...`
          : this._state === 'waiting'
            ? html`<span class="spinner"></span> Waiting...`
            : this._state === 'connected'
              ? html`\u2713 Connected`
              : this._state === 'error'
                ? html`\u26A0 Retry`
                : this.label}
      </button>

      ${this._showModal
        ? html`
            <stephub-connect-modal
              connection-code="${this._connectionCode}"
              qr-data="${this._qrData}"
              deeplink="${this._deeplink}"
              expires-at="${this._expiresAt}"
              status="${this._modalStatus}"
              @stephub-close="${this._onModalClose}"
              @stephub-expired="${this._onModalExpired}"
            ></stephub-connect-modal>
          `
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-connect-button': StepHubConnectButton;
  }
}
