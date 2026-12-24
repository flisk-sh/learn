// Answers a question of a customer: node receptionist.mjs "How much is a haircut?"
const URL = process.env.MODEL_URL || 'https://inference.flisk.si/v1/guest/messages';
const CALL = 'Please call us, we are happy to help.';
const FACTS = `You answer customers of Salon Lena in one short sentence.
Prices: a haircut is 25 euro, a beard is 15 euro.
Open Tuesday to Saturday, 9:00 to 17:00. Address: Mestni trg 5, Ljubljana.
If the answer is not in these facts, say exactly: Please call us.`;

export async function answer(question) {
  if (question.length > 300) return 'Please ask a shorter question.';
  try {
    const res = await fetch(URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'flisk-wolf-chat', max_tokens: 120, system: FACTS, messages: [{ role: 'user', content: question }] }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return CALL;
    const { content } = await res.json();
    return content?.[0]?.text || CALL;
  } catch {
    return CALL;
  }
}

// Only when somebody typed a question, so that server.mjs can use answer() too. The answer comes from outside: print it on one line.
if (process.argv[2]) console.log((await answer(process.argv[2])).replace(/[\r\n]+/g, ' '));
