/**
 * Vigenere Cipher - Standard 26 alphabet
 * E(x) = (x + k) mod 26
 * D(x) = (x - k) mod 26
 */

function cleanText(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, '')
}

export function vigenereEncrypt(plaintext: string, key: string): string {
  const clean = cleanText(plaintext)
  const cleanKey = cleanText(key)
  if (!cleanKey) return clean

  let result = ''
  for (let i = 0; i < clean.length; i++) {
    const p = clean.charCodeAt(i) - 65
    const k = cleanKey.charCodeAt(i % cleanKey.length) - 65
    const c = (p + k) % 26
    result += String.fromCharCode(c + 65)
  }
  return result
}

export function vigenereDecrypt(ciphertext: string, key: string): string {
  const clean = cleanText(ciphertext)
  const cleanKey = cleanText(key)
  if (!cleanKey) return clean

  let result = ''
  for (let i = 0; i < clean.length; i++) {
    const c = clean.charCodeAt(i) - 65
    const k = cleanKey.charCodeAt(i % cleanKey.length) - 65
    const p = ((c - k) % 26 + 26) % 26
    result += String.fromCharCode(p + 65)
  }
  return result
}

export function getVigenereTable(key: string): string[][] {
  const cleanKey = cleanText(key)
  if (!cleanKey) return []

  const table: string[][] = []
  for (let i = 0; i < cleanKey.length; i++) {
    const shift = cleanKey.charCodeAt(i) - 65
    const row: string[] = []
    for (let j = 0; j < 26; j++) {
      row.push(String.fromCharCode(((j + shift) % 26) + 65))
    }
    table.push(row)
  }
  return table
}
