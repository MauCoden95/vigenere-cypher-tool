export interface VigenereStep {
  originalChar: string;
  keyChar: string;
  resultChar: string;
  originalVal: number; // 0-25 or -1 for non-alphabetic
  keyVal: number;      // 0-25 or -1
  resultVal: number;   // 0-25 or -1
  isAlphabetic: boolean;
  charIndex: number;   // index in the full text string
  keyIndex: number;    // index in the repeated key sequence
}

export interface CipherHistoryItem {
  id: string;
  inputText: string;
  key: string;
  outputText: string;
  isEncrypt: boolean;
  timestamp: number;
}
