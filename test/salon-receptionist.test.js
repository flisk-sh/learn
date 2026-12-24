// The receptionist prints what a model answers, so an answer with line breaks must stay one line.
import { expect, test } from 'bun:test';
import { fileURLToPath } from 'node:url';

test('a multiline answer is printed on one line', async () => {
  const server = Bun.serve({ port: 0, fetch: () => Response.json({ content: [{ text: 'first\r\nsecond\nthird' }] }) });
  try {
    const file = fileURLToPath(new URL('../solutions/74-salon-receptionist/receptionist.mjs', import.meta.url));
    const run = Bun.spawn(['bun', file, 'Hello'], { env: { ...process.env, MODEL_URL: server.url.href }, stdout: 'pipe' });
    expect(await new Response(run.stdout).text()).toBe('first second third\n');
  } finally {
    server.stop(true);
  }
});
