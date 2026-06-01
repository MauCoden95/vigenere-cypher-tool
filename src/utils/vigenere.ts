import { VigenereStep } from '../types';

/**
 * Encrypts or decrypts text using the Vigenère cipher.
 * Preserves the casing of original characters and leaves non-alphabetical characters unchanged.
 * Non-alphabetical characters do not advance the key index sequence.
 */
export function processVigenere(
  text: string,
  rawKey: string,
  isEncrypt: boolean
): { outputText: string; steps: VigenereStep[] } {
  // Preprocess key to only keep alphabetic uppercase characters
  const cleanKey = rawKey.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const steps: VigenereStep[] = [];
  let outputText = '';
  let validKeyIndex = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const isLetter = /[a-zA-Z]/.test(char);

    // If it's not a letter or if key is empty, no shift happens
    if (!isLetter || cleanKey.length === 0) {
      steps.push({
        originalChar: char,
        keyChar: cleanKey.length > 0 ? cleanKey[validKeyIndex % cleanKey.length] : 'A',
        resultChar: char,
        originalVal: -1,
        keyVal: cleanKey.length > 0 ? (cleanKey[validKeyIndex % cleanKey.length].charCodeAt(0) - 65) : 0,
        resultVal: -1,
        isAlphabetic: false,
        charIndex: i,
        keyIndex: cleanKey.length > 0 ? (validKeyIndex % cleanKey.length) : 0,
      });
      outputText += char;
      continue;
    }

    const isUpper = char === char.toUpperCase();
    const baseCode = isUpper ? 65 : 97; // 'A' or 'a'
    const originalVal = char.charCodeAt(0) - baseCode;

    const currentKeyChar = cleanKey[validKeyIndex % cleanKey.length];
    const keyVal = currentKeyChar.charCodeAt(0) - 65; // 'A' = 0

    let resultVal = 0;
    if (isEncrypt) {
      resultVal = (originalVal + keyVal) % 26;
    } else {
      resultVal = (originalVal - keyVal + 26) % 26;
    }

    const resultChar = String.fromCharCode(baseCode + resultVal);

    steps.push({
      originalChar: char,
      keyChar: currentKeyChar,
      resultChar: resultChar,
      originalVal: originalVal,
      keyVal: keyVal,
      resultVal: resultVal,
      isAlphabetic: true,
      charIndex: i,
      keyIndex: validKeyIndex % cleanKey.length,
    });

    outputText += resultChar;
    // Only letters advance the key alignment
    validKeyIndex++;
  }

  return { outputText, steps };
}

/**
 * Generates a random alphanumeric-compatible key of a specific length
 */
export function generateRandomKey(length: number = 8): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return result;
}
