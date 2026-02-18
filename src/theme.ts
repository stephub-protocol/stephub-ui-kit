import { css } from 'lit';

export type TrustTier = 'DIAMOND' | 'GOLD' | 'SILVER' | 'BRONZE' | 'WOOD';

export const TIER_COLORS: Record<TrustTier, { primary: string; bg: string; text: string }> = {
  DIAMOND: { primary: '#00BCD4', bg: 'rgba(0,188,212,0.2)', text: '#4DD0E1' },
  GOLD: { primary: '#EAB308', bg: 'rgba(234,179,8,0.2)', text: '#FACC15' },
  SILVER: { primary: '#9CA3AF', bg: 'rgba(156,163,175,0.2)', text: '#D1D5DB' },
  BRONZE: { primary: '#F97316', bg: 'rgba(249,115,22,0.2)', text: '#FB923C' },
  WOOD: { primary: '#EF4444', bg: 'rgba(239,68,68,0.2)', text: '#F87171' },
};

export const TIER_EMOJI: Record<TrustTier, string> = {
  DIAMOND: '\u{1F48E}',
  GOLD: '\u{1F947}',
  SILVER: '\u{1F948}',
  BRONZE: '\u{1F949}',
  WOOD: '\u{1FAB5}',
};

export const TIER_ORDER: TrustTier[] = ['DIAMOND', 'GOLD', 'SILVER', 'BRONZE', 'WOOD'];

export const themeDefaults = css`
  :host {
    --stephub-font-family: 'Inter', system-ui, -apple-system, sans-serif;
    --stephub-border-radius: 12px;
    --stephub-border-radius-sm: 8px;

    --stephub-color-primary: #00BCD4;
    --stephub-color-primary-light: #4DD0E1;
    --stephub-color-primary-dark: #0097A7;

    --stephub-bg: #0A0A1A;
    --stephub-bg-surface: #1A1A2E;
    --stephub-bg-surface-hover: #242440;
    --stephub-bg-overlay: rgba(10, 10, 26, 0.85);

    --stephub-text-primary: #FFFFFF;
    --stephub-text-secondary: #9CA3AF;
    --stephub-text-muted: #6B7280;

    --stephub-color-success: #4CAF50;
    --stephub-color-error: #EF5350;
    --stephub-color-warning: #EAB308;

    --stephub-border: rgba(255, 255, 255, 0.08);
    --stephub-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);

    font-family: var(--stephub-font-family);
    color: var(--stephub-text-primary);
  }
`;
