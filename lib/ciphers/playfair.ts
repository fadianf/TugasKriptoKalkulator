/**
 * Playfair Cipher - 26 alphabet variant
 * Uses a 5x5 matrix (I/J combined) or 5x6 grid
 * Standard: I and J share a position
 */

function cleanText(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I')
}

function generateMatrix(key: string): string[][] {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I')
  const seen = new Set<string>()
  const letters: string[] = []

  for (const ch of cleanKey) {
    if (!seen.has(ch)) {
      seen.add(ch)
      letters.push(ch)
    }
  }

  for (let i = 0; i < 26; i++) {
    const ch = String.fromCharCode(65 + i)
    if (ch === 'J') continue
    if (!seen.has(ch)) {
      seen.add(ch)
      letters.push(ch)
    }
  }

  const matrix: string[][] = []
  for (let r = 0; r < 5; r++) {
    matrix.push(letters.slice(r * 5, r * 5 + 5))
  }
  return matrix
}

function findPosition(matrix: string[][], ch: string): [number, number] {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === ch) return [r, c]
    }
  }
  return [-1, -1]
}

function preparePairs(text: string): string[] {
  const clean = cleanText(text)
  const pairs: string[] = []
  let i = 0

  while (i < clean.length) {
    const first = clean[i]
    if (i + 1 >= clean.length) {
      pairs.push(first + 'X')
      i++
    } else if (clean[i] === clean[i + 1]) {
      pairs.push(first + 'X')
      i++
    } else {
      pairs.push(first + clean[i + 1])
      i += 2
    }
  }
  return pairs
}

export function getPlayfairMatrix(key: string): string[][] {
  return generateMatrix(key)
}

export function playfairEncrypt(plaintext: string, key: string): string {
  const matrix = generateMatrix(key)
  const pairs = preparePairs(plaintext)
  let result = ''

  for (const pair of pairs) {
    const [r1, c1] = findPosition(matrix, pair[0])
    const [r2, c2] = findPosition(matrix, pair[1])

    if (r1 === r2) {
      // Same row: shift right
      result += matrix[r1][(c1 + 1) % 5]
      result += matrix[r2][(c2 + 1) % 5]
    } else if (c1 === c2) {
      // Same column: shift down
      result += matrix[(r1 + 1) % 5][c1]
      result += matrix[(r2 + 1) % 5][c2]
    } else {
      // Rectangle: swap columns
      result += matrix[r1][c2]
      result += matrix[r2][c1]
    }
  }
  return result
}

export function playfairDecrypt(ciphertext: string, key: string): string {
  const matrix = generateMatrix(key)
  const clean = cleanText(ciphertext)
  const pairs: string[] = []

  for (let i = 0; i < clean.length; i += 2) {
    if (i + 1 < clean.length) {
      pairs.push(clean[i] + clean[i + 1])
    }
  }

  let result = ''
  for (const pair of pairs) {
    const [r1, c1] = findPosition(matrix, pair[0])
    const [r2, c2] = findPosition(matrix, pair[1])

    if (r1 === r2) {
      // Same row: shift left
      result += matrix[r1][(c1 + 4) % 5]
      result += matrix[r2][(c2 + 4) % 5]
    } else if (c1 === c2) {
      // Same column: shift up
      result += matrix[(r1 + 4) % 5][c1]
      result += matrix[(r2 + 4) % 5][c2]
    } else {
      // Rectangle: swap columns
      result += matrix[r1][c2]
      result += matrix[r2][c1]
    }
  }
  return result
}
