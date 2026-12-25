import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { expect, it } from 'vitest';
import { base, distDir, pages, visibleText } from '../support/dist';

it('preserves the original pages and keeps comparison navigation within each version', () => {
  const versions = ['prod', 'staging', 'stagingv2'];
  const present = versions.filter((name) => existsSync(join(distDir, name)));
  if (!present.length && process.env.GITHUB_WORKFLOW !== 'Deploy to GitHub Pages') return;
  expect(present).toEqual(versions);
  for (const name of present) {
    const prefix = `${base}/${name}/`;
    const home = parse(readFileSync(join(distDir, name, 'index.html'), 'utf8'));
    if (name === 'stagingv2') {
      expect(home.querySelectorAll('.hero__index-item')).toHaveLength(4);
      expect(home.querySelectorAll('.pa-row')).toHaveLength(0);
      expect(home.querySelector('header a[href$="/faq"]')).not.toBeNull();
    } else {
      expect(home.querySelectorAll('.pa-row')).toHaveLength(name === 'prod' ? 3 : 6);
    }
    expect(home.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
    for (const link of home.querySelectorAll('a[href^="/"]')) {
      expect(link.getAttribute('href')?.startsWith(prefix)).toBe(true);
    }
  }
  for (const page of pages) {
    const html = readFileSync(join(distDir, 'prod', page.file), 'utf8');
    expect(visibleText({ ...page, html, dom: parse(html) }), page.route).toBe(visibleText(page));
  }
});
