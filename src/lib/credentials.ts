// Login credentials for the simulated CBT: the real program gets them from the test
// administrator, here they are drawn at random for every login.

const digit = () => String(Math.floor(Math.random() * 10));
const letter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));

/** 10-digit Authorization Key, e.g. 2386402114. */
export const randomAuthKey = () => Array.from({ length: 10 }, digit).join("");

/** Admin No. in the program's format: a letter and five digits, e.g. B02276. */
export const randomAdminNo = () => letter() + Array.from({ length: 5 }, digit).join("");

/** ID/Passport No. as a 16-digit NIK (Indonesian identity card number). */
export const randomIdNo = () => String(1 + Math.floor(Math.random() * 9)) + Array.from({ length: 15 }, digit).join("");

/** 6-digit Secret Code the supervisor enters on the Test Taker Identity form. */
export const randomSecretCode = () => Array.from({ length: 6 }, digit).join("");

/** A random character of the same kind (digit or letter), for the rolling animation. */
export const randomLike = (c: string) => (/\d/.test(c) ? digit() : letter());
