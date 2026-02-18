import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { themeDefaults } from '../theme.js';
import { buttonStyles, animations, spinnerStyles } from '../styles.js';
import './connect-modal.js';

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

  /** Button display text */
  @property({ type: String }) label = 'Connect StepHub';

  /** Button state — controlled externally by the partner */
  @property({ type: String }) state: 'idle' | 'connecting' | 'waiting' | 'connected' | 'error' = 'idle';

  /** Show the connect modal */
  @property({ type: Boolean, attribute: 'show-modal' }) showModal = false;

  /** Modal props — passed through when showModal=true */
  @property({ type: String, attribute: 'connection-code' }) connectionCode = '';
  @property({ type: String, attribute: 'qr-data' }) qrData = '';
  @property({ type: String }) deeplink = '';
  @property({ type: String, attribute: 'expires-at' }) expiresAt = '';
  @property({ type: String, attribute: 'modal-status' }) modalStatus: 'pending' | 'authorized' | 'expired' = 'pending';

  private _onClick() {
    if (this.state === 'connecting' || this.state === 'waiting') return;
    this.dispatchEvent(new CustomEvent('stephub-connect-click', { bubbles: true, composed: true }));
  }

  private _onModalClose() {
    this.dispatchEvent(new CustomEvent('stephub-modal-close', { bubbles: true, composed: true }));
  }

  render() {
    const isDisabled = this.state === 'connecting' || this.state === 'waiting';

    return html`
      <button
        class="btn btn-primary connect-btn
          ${this.state === 'connected' ? 'connected' : ''}
          ${this.state === 'error' ? 'error-state' : ''}"
        ?disabled="${isDisabled}"
        @click="${this._onClick}"
      >
        ${this.state === 'connecting'
          ? html`<span class="spinner"></span> Connecting...`
          : this.state === 'waiting'
            ? html`<span class="spinner"></span> Waiting...`
            : this.state === 'connected'
              ? html`\u2713 Connected`
              : this.state === 'error'
                ? html`\u26A0 Retry`
                : this.label}
      </button>

      ${this.showModal
        ? html`
            <stephub-connect-modal
              connection-code="${this.connectionCode}"
              qr-data="${this.qrData}"
              deeplink="${this.deeplink}"
              expires-at="${this.expiresAt}"
              status="${this.modalStatus}"
              @stephub-close="${this._onModalClose}"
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
