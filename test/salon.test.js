// What the salon course hands to learners: the answer stays on one line, and the status check is https only.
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

test('the status check refuses a plain-text address, even one that answers 200', async () => {
  const server = Bun.serve({ port: 0, fetch: () => new Response('ok') });
  try {
    const file = fileURLToPath(new URL('../solutions/76-salon-launch/status.sh', import.meta.url));
    const run = Bun.spawn(['bash', file, server.url.href], { stdout: 'pipe' });
    expect(await run.exited).toBe(1);
  } finally {
    server.stop(true);
  }
});
