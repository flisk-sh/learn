// A fair shuffle, for the questions and options of the exam and of the course tests.
const randomIndex = (maxExclusive) => {
  const range = maxExclusive >>> 0;
  const maxUint32PlusOne = 0x1_0000_0000;
  const limit = Math.floor(maxUint32PlusOne / range) * range;
  const buf = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % range;
};

export const shuffled = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
