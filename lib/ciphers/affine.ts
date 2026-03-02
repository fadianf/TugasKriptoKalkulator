/**
 * Affine Cipher
 * E(x) = (ax + b) mod 26
 * D(x) = a^(-1)(x - b) mod 26
 * where a must be coprime with 26
 */

function cleanText(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, '')
}

function gcd(a: number, b: number): number {
  while (b !== 0) {
    const temp = b
    b = a % b
    a = temp
  }
  return a
}

function modInverse(a: number, m: number): number {
  a = ((a % m) + m) % m
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x
  }
  return -1
}

export function isValidA(a: number): boolean {
  return gcd(a, 26) === 1
}

export function getValidAValues(): number[] {
  const valid: number[] = []
  for (let i = 1; i < 26; i++) {
    if (gcd(i, 26) === 1) valid.push(i)
  }
  return valid
}

export function affineEncrypt(plaintext: string, a: number, b: number): string {
  if (!isValidA(a)) {
    throw new Error(`'a' (${a}) must be coprime with 26. Valid values: ${getValidAValues().join(', ')}`)
  }

  const clean = cleanText(plaintext)
  let result = ''
  for (let i = 0; i < clean.length; i++) {
    const x = clean.charCodeAt(i) - 65
    const encrypted = (a * x + b) % 26
    result += String.fromCharCode(encrypted + 65)
  }
  return result
}

export function affineDecrypt(ciphertext: string, a: number, b: number): string {
  if (!isValidA(a)) {
    throw new Error(`'a' (${a}) must be coprime with 26. Valid values: ${getValidAValues().join(', ')}`)
  }

  const aInv = modInverse(a, 26)
  if (aInv === -1) {
    throw new Error(`Modular inverse of ${a} does not exist mod 26`)
  }

  const clean = cleanText(ciphertext)
  let result = ''
  for (let i = 0; i < clean.length; i++) {
    const y = clean.charCodeAt(i) - 65
    const decrypted = ((aInv * ((y - b) % 26 + 26)) % 26 + 26) % 26
    result += String.fromCharCode(decrypted + 65)
  }
  return result
}
