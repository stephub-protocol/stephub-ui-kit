import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { themeDefaults, TIER_COLORS, TIER_EMOJI, type TrustTier } from '../theme.js';

@customElement('stephub-trust-badge')
export class StepHubTrustBadge extends LitElement {
  static styles = [
    themeDefaults,
    css`
      :host {
        display: inline-flex;
      }

      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border-radius: 999px;
        font-weight: 600;
        white-space: nowrap;
        transition: transform 0.2s ease;
      }

      .badge:hover {
        transform: scale(1.03);
      }

      .badge.sm {
        padding: 4px 10px;
        font-size: 12px;
        gap: 4px;
      }

      .badge.md {
        padding: 6px 14px;
        font-size: 14px;
      }

      .badge.lg {
        padding: 8px 18px;
        font-size: 16px;
        gap: 8px;
      }

      .emoji {
        line-height: 1;
      }

      .score {
        opacity: 0.8;
        font-weight: 500;
      }
    `,
  ];

  @property({ type: String }) tier: TrustTier = 'SILVER';
  @property({ type: String }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Number }) score?: number;

  render() {
    const colors = TIER_COLORS[this.tier] || TIER_COLORS.SILVER;
    const emoji = TIER_EMOJI[this.tier] || '';

    return html`
      <span
        class="badge ${this.size}"
        style="background: ${colors.bg}; color: ${colors.text}; border: 1px solid ${colors.primary}33;"
      >
        <span class="emoji">${emoji}</span>
        <span class="label">${this.tier}</span>
        ${this.score != null
          ? html`<span class="score">${this.score}</span>`
          : ''}
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-trust-badge': StepHubTrustBadge;
  }
}
