// Login credentials for the simulated CBT: the real program gets them from the test
// administrator, here they are drawn at random for every login.

const digit = () => String(Math.floor(Math.random() * 10));
const letter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));

/** 10-digit Authorization Key, e.g. 2386402114. */
export const randomAuthKey = () => Array.from({ length: 10 }, digit).join("");

/** Admin No. in the program's format: a letter and five digits, e.g. B02276. */
export const randomAdminNo = () => letter() + Array.from({ length: 5 }, digit).join("");

/** A random character of the same kind (digit or letter), for the rolling animation. */
export const randomLike = (c: string) => (/\d/.test(c) ? digit() : letter());
