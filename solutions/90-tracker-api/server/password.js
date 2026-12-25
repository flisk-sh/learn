import { timingSafeEqual } from 'node:crypto';

// Lets a request go on only when it brings the header "authorization: Bearer <password>".
export const needPassword = (password) => (req, res, next) => {
  const sent = Buffer.from(req.get('authorization') ?? '');
  const right = Buffer.from(`Bearer ${password}`);
  if (password && sent.length === right.length && timingSafeEqual(sent, right)) return next();
  res.status(401).json({ error: 'The password is missing or wrong.' });
};
