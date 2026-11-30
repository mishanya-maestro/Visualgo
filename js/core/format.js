export function plural(number, forms) {
  const n = number % 100;
  if (n >= 11 && n <= 19) return forms[2];
  if (n % 10 === 1) return forms[0];
  if (n % 10 >= 2 && n % 10 <= 4) return forms[1];
  return forms[2];
}

export function formatElapsed(stepIndex) {
  const seconds = Math.round(stepIndex * 0.8);
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainder = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}
