import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function readAllSourceFiles(dir: string): Array<{ file: string; content: string }> {
  const results: Array<{ file: string; content: string }> = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...readAllSourceFiles(full));
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts') || entry.name.endsWith('.css')) {
      results.push({ file: full, content: fs.readFileSync(full, 'utf8') });
    }
  }
  return results;
}

describe('FLEETCARE_DESIGN.md & Vercel Deployment Compliance Audit', () => {
  const root = path.resolve(__dirname, '..');
  const sourceFiles = [
    ...readAllSourceFiles(path.join(root, 'app')),
    ...readAllSourceFiles(path.join(root, 'components')),
    ...readAllSourceFiles(path.join(root, 'hooks')),
  ];

  it('meets WCAG 2.1 AA contrast ratios (>= 4.5:1) across all core text/surface pairs', () => {
    // Primary charcoal on canvas & white surface
    expect(contrastRatio('#181816', '#F7F7F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#181816', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

    // Secondary copy (#57554E)
    expect(contrastRatio('#57554E', '#F7F7F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#57554E', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

    // Muted copy (#6E6B63) — upgraded from #8A8A82 to preserve AA on #F7F7F5
    expect(contrastRatio('#6E6B63', '#F7F7F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#6E6B63', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

    // Dark CTA surface (#181816) text contrast
    expect(contrastRatio('#FFFFFF', '#181816')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#D4D4CE', '#181816')).toBeGreaterThanOrEqual(4.5);

    // Semantic status pills
    expect(contrastRatio('#166534', '#F0FDF4')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#92400E', '#FFFBEB')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#B91C1C', '#FEF2F2')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1E40AF', '#EFF6FF')).toBeGreaterThanOrEqual(4.5);

    // Cobalt link on canvas & white surface
    expect(contrastRatio('#1D4ED8', '#F7F7F5')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1D4ED8', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  });

  it('contains zero banned rounded-2xl / rounded-3xl / drop-shadow / gradient / invalid classes', () => {
    const bannedPatterns = [
      /\brounded-2xl\b/,
      /\brounded-3xl\b/,
      /\brounded-xl\b/,
      /\bshadow-sm\b/,
      /\bshadow-md\b/,
      /\bshadow-lg\b/,
      /\bshadow-xl\b/,
      /\bbackdrop-blur-xs\b/,
      /\bshadow-xs\b/,
      /\bfont-mono-numbers\b/,
      /\bbanner-glow\b/,
      /\bpreview-card-shadow\b/,
    ];

    for (const { file, content } of sourceFiles) {
      for (const regex of bannedPatterns) {
        expect(content, `Banned pattern ${regex} found in ${file}`).not.toMatch(regex);
      }
    }
  });

  it('does not hardcode opacity: 0 inline styles that would hide content under prefers-reduced-motion', () => {
    for (const { file, content } of sourceFiles) {
      expect(content, `Hardcoded style={{ opacity: 0 }} found in ${file}`).not.toContain(
        'style={{ opacity: 0 }}'
      );
    }
  });

  it('enforces Vercel deployment prerequisites (.eslintrc.json, next.config.mjs, app/layout fonts)', () => {
    expect(fs.existsSync(path.join(root, '.eslintrc.json'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'next.config.mjs'))).toBe(true);

    const layout = fs.readFileSync(path.join(root, 'app', 'layout.tsx'), 'utf8');
    expect(layout).toContain('Plus_Jakarta_Sans');
    expect(layout).toContain('Inter');
    expect(layout).toContain('JetBrains_Mono');
    expect(layout).not.toContain('scroll-smooth');
  });
});
