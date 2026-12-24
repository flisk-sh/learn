// Asks a Flisk product to use one of its tools: node tool.mjs <host> <tool> '<input as JSON>'
// A value such as "@index.html" is replaced by the text of that file.
import { readFileSync } from 'node:fs';

const [host, name, input = '{}'] = process.argv.slice(2);
const args = JSON.parse(input, (key, value) => (typeof value === 'string' && value.startsWith('@') ? readFileSync(value.slice(1), 'utf8') : value));
const res = await fetch(`https://${host}/mcp`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  signal: AbortSignal.timeout(50_000),
});
const text = await res.text();
const { result } = JSON.parse(text.slice(text.indexOf('{')));
// The answer comes from outside: print it line by line, without control characters.
for (const line of String(result?.content?.[0]?.text ?? text).split('\n')) console.log(line.replace(/[\r\n\x1b]/g, ''));
if (!result || result.isError) process.exitCode = 1;
