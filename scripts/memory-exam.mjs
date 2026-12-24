// The exam's storage in memory, for the tests and the local run: Durable Objects, and Workers KV with made-up questions.
import { ExamRecord, RULES } from '../src/exam.js';

export const madeUpBank = (times = 3) => ({
  version: 'made-up',
  questions: Object.entries(RULES.perArea).flatMap(([domain, of]) => Array.from({ length: of * times }, (_, i) => {
    const two = i % 5 === 0;
    return { id: `${domain}-${i}`, domain, q: `Made-up question ${i + 1} about ${domain}.${two ? ' (Choose two.)' : ''}`, answers: two ? 2 : 1, options: two ? ['right one', 'right two', 'wrong one', 'wrong two'] : ['right one', 'wrong one', 'wrong two', 'wrong three'] };
  })),
});

export function memoryExam({ bank = madeUpBank(), now = Date.now } = {}) {
  const objects = new Map();
  const make = () => {
    const data = new Map(), alarm = { at: null };
    const storage = {
      get: async (k) => structuredClone(data.get(k)),
      list: async ({ prefix = '' } = {}) => new Map([...data].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, structuredClone(v)])),
      put: async (k, v) => { for (const [key, value] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) data.set(key, structuredClone(value)); },
      delete: async (k) => { for (const key of [k].flat()) data.delete(key); },
      deleteAll: async () => { data.clear(); alarm.at = null; },
      setAlarm: async (at) => { alarm.at = at; },
      getAlarm: async () => alarm.at,
      deleteAlarm: async () => { alarm.at = null; },
    };
    return { data, alarm, record: new ExamRecord({ storage }, {}, now) };
  };
  const object = (name) => { if (!objects.has(name)) objects.set(name, make()); return objects.get(name); };
  return {
    object,
    EXAM: { idFromName: (name) => name, get: (name) => ({ fetch: (url, init) => object(name).record.fetch(new Request(url, init)) }) },
    EXAM_QUESTIONS: { get: async () => bank },
  };
}
