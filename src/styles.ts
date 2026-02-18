import { css } from 'lit';

export const glassCard = css`
  .glass-card {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.05) 0%,
      rgba(255, 255, 255, 0.02) 100%
    );
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--stephub-border);
    border-radius: var(--stephub-border-radius);
    box-shadow: var(--stephub-shadow);
    padding: 16px;
  }
`;

export const animations = css`
  @keyframes stephub-fade-in {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes stephub-scale-in {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }

  @keyframes stephub-count-up {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes stephub-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }

  @keyframes stephub-spin {
    to { transform: rotate(360deg); }
  }

  @keyframes stephub-ring-fill {
    from { stroke-dashoffset: var(--ring-circumference, 283); }
    to { stroke-dashoffset: var(--ring-offset, 0); }
  }

  .animate-fade-in {
    animation: stephub-fade-in 0.3s ease-out;
  }

  .animate-scale-in {
    animation: stephub-scale-in 0.2s ease-out;
  }

  .animate-pulse {
    animation: stephub-pulse 1.5s ease-in-out infinite;
  }
`;

export const buttonStyles = css`
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border: none;
    border-radius: var(--stephub-border-radius-sm);
    font-family: var(--stephub-font-family);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    line-height: 1.4;
  }

  .btn-primary {
    background: var(--stephub-color-primary);
    color: #fff;
  }

  .btn-primary:hover {
    background: var(--stephub-color-primary-light);
    transform: translateY(-1px);
  }

  .btn-primary:active {
    transform: translateY(0);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  .btn-secondary {
    background: var(--stephub-bg-surface);
    color: var(--stephub-text-primary);
    border: 1px solid var(--stephub-border);
  }

  .btn-secondary:hover {
    background: var(--stephub-bg-surface-hover);
  }
`;

export const typography = css`
  .text-sm { font-size: 12px; }
  .text-base { font-size: 14px; }
  .text-lg { font-size: 18px; }
  .text-xl { font-size: 24px; }
  .text-2xl { font-size: 32px; }
  .text-3xl { font-size: 40px; }

  .font-medium { font-weight: 500; }
  .font-semibold { font-weight: 600; }
  .font-bold { font-weight: 700; }

  .text-secondary { color: var(--stephub-text-secondary); }
  .text-muted { color: var(--stephub-text-muted); }
  .text-success { color: var(--stephub-color-success); }
  .text-error { color: var(--stephub-color-error); }
`;

export const spinnerStyles = css`
  .spinner {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: stephub-spin 0.6s linear infinite;
  }
`;
