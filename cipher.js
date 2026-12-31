// THE CAESAR CIPHER, about 2,000 years old. Every letter moves the same number of places along the alphabet.
// With key 3, A becomes D, B becomes E, and Z starts again at C. Moving back by the same number undoes it.

const A = 65, a = 97;      // the numbers a computer uses for "A" and "a"

export function shift(text, by) {
  return [...text].map(letter => {
    const start = /[A-Z]/.test(letter) ? A : /[a-z]/.test(letter) ? a : 0;
    if (!start) return letter;                                              // spaces and punctuation stay the same
    const place = letter.charCodeAt(0) - start;                             // A is 0, B is 1 ... Z is 25
    return String.fromCharCode(start + (((place + by) % 26) + 26) % 26);     // % 26 is what makes Z go back to A
  }).join('');
}
export const encrypt = (text, key) => shift(text, key), decrypt = (text, key) => shift(text, -key);
