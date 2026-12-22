// The GitHub name for the page to show, readable by scripts. It proves nothing: every action checks the session.
const DAYS = 7;
export const nameCookie = (login, days = DAYS) => `learn_name=${login}; Path=/; Secure; SameSite=Lax; Max-Age=${login ? days * 86400 : 0}`;
