import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { StepHubClient, type PrepareAttestationResponse } from '@stephub/partner-sdk';
import { themeDefaults } from '../theme.js';
import { glassCard, animations, buttonStyles, spinnerStyles } from '../styles.js';

type FlowState = 'idle' | 'preparing' | 'ready' | 'confirming' | 'done' | 'error';

@customElement('stephub-attestation-flow')
export class StepHubAttestationFlow extends LitElement {
  static styles = [
    themeDefaults,
    glassCard,
    animations,
    buttonStyles,
    spinnerStyles,
    css`
      :host {
        display: block;
      }

      .container {
        animation: stephub-fade-in 0.3s ease-out;
        max-width: 420px;
      }

      .title {
        font-size: 16px;
        font-weight: 700;
        margin: 0 0 16px;
      }

      .info-grid {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 8px 12px;
        margin-bottom: 16px;
        font-size: 13px;
      }

      .info-label {
        color: var(--stephub-text-secondary);
        font-weight: 500;
      }

      .info-value {
        word-break: break-all;
        font-family: monospace;
        font-size: 12px;
      }

      .info-value.normal {
        font-family: var(--stephub-font-family);
        font-size: 13px;
      }

      .actions {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 16px;
      }

      .full-width {
        width: 100%;
        justify-content: center;
      }

      .input-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .input-group label {
        font-size: 12px;
        color: var(--stephub-text-secondary);
        font-weight: 500;
      }

      .input-group input {
        width: 100%;
        padding: 10px 12px;
        background: var(--stephub-bg);
        border: 1px solid var(--stephub-border);
        border-radius: var(--stephub-border-radius-sm);
        color: var(--stephub-text-primary);
        font-family: monospace;
        font-size: 13px;
        outline: none;
        transition: border-color 0.15s;
        box-sizing: border-box;
      }

      .input-group input:focus {
        border-color: var(--stephub-color-primary);
      }

      .input-group input::placeholder {
        color: var(--stephub-text-muted);
      }

      .error-msg {
        color: var(--stephub-color-error);
        font-size: 13px;
        margin-top: 8px;
      }

      .success {
        text-align: center;
        padding: 16px 0;
      }

      .success .icon {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }

      .success .msg {
        color: var(--stephub-color-success);
        font-weight: 600;
        font-size: 16px;
        margin-bottom: 8px;
      }

      .success a {
        color: var(--stephub-color-primary-light);
        font-size: 13px;
      }

      .divider {
        border: none;
        border-top: 1px solid var(--stephub-border);
        margin: 16px 0;
      }
    `,
  ];

  @property({ type: String, attribute: 'client-id' }) clientId = '';
  @property({ type: String, attribute: 'client-secret' }) clientSecret = '';
  @property({ type: String, attribute: 'api-url' }) apiUrl = 'https://api.stephubprotocol.xyz';
  @property({ type: String, attribute: 'user-id' }) userId = '';

  @state() private _state: FlowState = 'idle';
  @state() private _attestation: PrepareAttestationResponse | null = null;
  @state() private _txHash = '';
  @state() private _attestationUid = '';
  @state() private _error = '';
  @state() private _easScanUrl = '';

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

  private async _prepare() {
    this._state = 'preparing';
    this._error = '';
    try {
      const client = this._getClient();
      const result = await client.prepareAttestation(this.userId);
      this._attestation = result;
      this._state = 'ready';

      this.dispatchEvent(
        new CustomEvent('stephub-attestation-prepared', {
          bubbles: true,
          composed: true,
          detail: {
            encodedData: result.encodedData,
            easContractAddress: result.easContractAddress,
            schemaUid: result.schemaUid,
            recipient: result.recipient,
            chainId: result.chainId,
            attestFee: result.attestFee,
            revocable: result.revocable,
          },
        }),
      );
    } catch (err) {
      this._state = 'error';
      this._error = err instanceof Error ? err.message : 'Failed to prepare attestation';
    }
  }

  private async _confirm() {
    if (!this._attestationUid.trim() || !this._txHash.trim()) return;

    this._state = 'confirming';
    this._error = '';
    try {
      const client = this._getClient();
      const result = await client.confirmAttestation(this.userId, this._attestationUid, this._txHash);
      this._easScanUrl = result.easScanUrl;
      this._state = 'done';

      this.dispatchEvent(
        new CustomEvent('stephub-attestation-confirmed', {
          bubbles: true,
          composed: true,
          detail: {
            attestationUid: result.attestationUid,
            easScanUrl: result.easScanUrl,
          },
        }),
      );
    } catch (err) {
      this._state = 'error';
      this._error = err instanceof Error ? err.message : 'Failed to confirm attestation';
    }
  }

  private _reset() {
    this._state = 'idle';
    this._attestation = null;
    this._txHash = '';
    this._attestationUid = '';
    this._error = '';
    this._easScanUrl = '';
  }

  render() {
    return html`
      <div class="glass-card container">
        <h3 class="title">On-Chain Attestation</h3>

        ${this._state === 'idle' ? html`
          <p style="font-size: 13px; color: var(--stephub-text-secondary); margin: 0 0 16px;">
            Create a verifiable on-chain proof of your physical activity using EAS (Ethereum Attestation Service).
          </p>
          <button class="btn btn-primary full-width" @click="${this._prepare}">
            Create Proof
          </button>
        ` : ''}

        ${this._state === 'preparing' ? html`
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:24px 0;">
            <span class="spinner"></span>
            <span style="font-size:14px;color:var(--stephub-text-secondary)">Preparing attestation...</span>
          </div>
        ` : ''}

        ${this._state === 'ready' && this._attestation ? html`
          <div class="info-grid">
            <span class="info-label">Schema</span>
            <span class="info-value">${this._attestation.schemaUid.slice(0, 10)}...${this._attestation.schemaUid.slice(-6)}</span>

            <span class="info-label">Chain ID</span>
            <span class="info-value normal">${this._attestation.chainId}</span>

            <span class="info-label">Contract</span>
            <span class="info-value">${this._attestation.easContractAddress.slice(0, 10)}...${this._attestation.easContractAddress.slice(-6)}</span>

            <span class="info-label">Recipient</span>
            <span class="info-value">${this._attestation.recipient.slice(0, 10)}...${this._attestation.recipient.slice(-6)}</span>

            <span class="info-label">Fee</span>
            <span class="info-value normal">${this._attestation.attestFee} wei</span>

            <span class="info-label">Revocable</span>
            <span class="info-value normal">${this._attestation.revocable ? 'Yes' : 'No'}</span>
          </div>

          <hr class="divider" />

          <p style="font-size: 12px; color: var(--stephub-text-muted); margin: 0 0 12px;">
            Submit the transaction using the encodedData above, then enter the attestation UID and tx hash below.
          </p>

          <div class="actions">
            <div class="input-group">
              <label>Attestation UID</label>
              <input
                type="text"
                placeholder="0x..."
                .value="${this._attestationUid}"
                @input="${(e: InputEvent) => { this._attestationUid = (e.target as HTMLInputElement).value; }}"
              />
            </div>

            <div class="input-group">
              <label>Transaction Hash</label>
              <input
                type="text"
                placeholder="0x..."
                .value="${this._txHash}"
                @input="${(e: InputEvent) => { this._txHash = (e.target as HTMLInputElement).value; }}"
              />
            </div>

            <button
              class="btn btn-primary full-width"
              ?disabled="${!this._attestationUid.trim() || !this._txHash.trim()}"
              @click="${this._confirm}"
            >
              Confirm Attestation
            </button>
          </div>
        ` : ''}

        ${this._state === 'confirming' ? html`
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:24px 0;">
            <span class="spinner"></span>
            <span style="font-size:14px;color:var(--stephub-text-secondary)">Confirming attestation...</span>
          </div>
        ` : ''}

        ${this._state === 'done' ? html`
          <div class="success">
            <span class="icon">\u2705</span>
            <div class="msg">Attestation Confirmed!</div>
            ${this._easScanUrl
              ? html`<a href="${this._easScanUrl}" target="_blank" rel="noopener noreferrer">View on EAS Scan \u2197</a>`
              : nothing}
          </div>
          <button class="btn btn-secondary full-width" @click="${this._reset}" style="margin-top:12px;">
            Create Another
          </button>
        ` : ''}

        ${this._state === 'error' ? html`
          <div class="error-msg">${this._error}</div>
          <button class="btn btn-secondary full-width" @click="${this._reset}" style="margin-top:12px;">
            Try Again
          </button>
        ` : ''}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-attestation-flow': StepHubAttestationFlow;
  }
}
