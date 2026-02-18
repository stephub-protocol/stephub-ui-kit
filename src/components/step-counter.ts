import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { themeDefaults } from '../theme.js';
import { animations } from '../styles.js';
import { formatNumberFull } from '../utils/format.js';

const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

@customElement('stephub-step-counter')
export class StepHubStepCounter extends LitElement {
  static styles = [
    themeDefaults,
    animations,
    css`
      :host {
        display: inline-flex;
      }

      .counter {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      svg {
        transform: rotate(-90deg);
      }

      .track {
        fill: none;
        stroke: var(--stephub-border);
        stroke-width: 6;
      }

      .progress {
        fill: none;
        stroke: var(--stephub-color-primary);
        stroke-width: 6;
        stroke-linecap: round;
        transition: stroke-dashoffset 1.2s ease-out;
      }

      .progress.complete {
        stroke: var(--stephub-color-success);
      }

      .center {
        position: absolute;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }

      .value {
        font-size: 22px;
        font-weight: 700;
        line-height: 1;
      }

      .goal-label {
        font-size: 11px;
        color: var(--stephub-text-secondary);
      }

      .goal-label .goal-value {
        font-weight: 600;
        color: var(--stephub-text-muted);
      }
    `,
  ];

  @property({ type: Number }) value = 0;
  @property({ type: Number }) goal = 10000;
  @property({ type: Boolean }) animated = false;

  @state() private _displayValue = 0;
  private _animFrame = 0;

  connectedCallback() {
    super.connectedCallback();
    if (this.animated) {
      this._animateCount();
    } else {
      this._displayValue = this.value;
    }
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('value') && this.animated) {
      this._animateCount();
    } else if (changed.has('value') && !this.animated) {
      this._displayValue = this.value;
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this._animFrame);
  }

  private _animateCount() {
    const start = this._displayValue;
    const end = this.value;
    const duration = 800;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      this._displayValue = Math.round(start + (end - start) * eased);
      if (t < 1) {
        this._animFrame = requestAnimationFrame(step);
      }
    };

    cancelAnimationFrame(this._animFrame);
    this._animFrame = requestAnimationFrame(step);
  }

  render() {
    const progress = Math.min(this.value / (this.goal || 1), 1);
    const offset = CIRCUMFERENCE * (1 - progress);
    const isComplete = progress >= 1;

    return html`
      <div class="counter">
        <svg width="120" height="120" viewBox="0 0 100 100">
          <circle class="track" cx="50" cy="50" r="${RADIUS}" />
          <circle
            class="progress ${isComplete ? 'complete' : ''}"
            cx="50" cy="50" r="${RADIUS}"
            stroke-dasharray="${CIRCUMFERENCE}"
            stroke-dashoffset="${offset}"
          />
        </svg>
        <div class="center">
          <span class="value">${formatNumberFull(this._displayValue)}</span>
          ${this.goal
            ? html`<span class="goal-label">/ <span class="goal-value">${formatNumberFull(this.goal)}</span></span>`
            : ''}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stephub-step-counter': StepHubStepCounter;
  }
}
