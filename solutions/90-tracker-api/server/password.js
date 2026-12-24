import { createHash, timingSafeEqual } from 'node:crypto';

const hash = (text) => createHash('sha256').update(text).digest();

// Lets a request go on only when it brings the header "authorization: Bearer <password>".
export const needPassword = (password) => (req, res, next) => {
  const sent = hash(req.get('authorization') ?? '');
  if (password && timingSafeEqual(sent, hash(`Bearer ${password}`))) return next();
  res.status(401).json({ error: 'The password is missing or wrong.' });
};
