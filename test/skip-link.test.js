import { expect, test } from 'bun:test';
import { page } from '../src/page.js';

for (const mode of ['learn', 'practice', 'exam']) {
  test(mode + ' exposes a keyboard skip link before the page chrome', () => {
    const html = page({ mode });
    expect(html).toMatch(/<body>\s*<a class="skip-to-content" href="#main-content">Skip to content<\/a>/);
    expect(html).toContain('<main id="main-content" tabindex="-1">');
    expect(html).toContain('.skip-to-content:focus{transform:none');
  });
}
