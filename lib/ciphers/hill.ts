/**
 * Hill Cipher
 * E(P) = K * P mod 26
 * D(C) = K^(-1) * C mod 26
 * Key is a square matrix (2x2 or 3x3)
 */

function cleanText(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, '')
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

function modInverse(a: number, m: number): number {
  a = mod(a, m)
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x
  }
  return -1
}

function determinant2x2(matrix: number[][]): number {
  return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]
}

function determinant3x3(m: number[][]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  )
}

function inverse2x2(matrix: number[][]): number[][] | null {
  const det = mod(determinant2x2(matrix), 26)
  const detInv = modInverse(det, 26)
  if (detInv === -1) return null

  return [
    [mod(matrix[1][1] * detInv, 26), mod(-matrix[0][1] * detInv, 26)],
    [mod(-matrix[1][0] * detInv, 26), mod(matrix[0][0] * detInv, 26)],
  ]
}

function cofactor3x3(m: number[][], row: number, col: number): number {
  const sub: number[] = []
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (r !== row && c !== col) sub.push(m[r][c])
    }
  }
  const det = sub[0] * sub[3] - sub[1] * sub[2]
  return ((row + col) % 2 === 0 ? 1 : -1) * det
}

function inverse3x3(m: number[][]): number[][] | null {
  const det = mod(determinant3x3(m), 26)
  const detInv = modInverse(det, 26)
  if (detInv === -1) return null

  const adjugate: number[][] = [[], [], []]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      // Transposed cofactor
      adjugate[c][r] = mod(cofactor3x3(m, r, c) * detInv, 26)
    }
  }
  return adjugate
}

export function parseKeyMatrix(keyStr: string): number[][] {
  const nums = keyStr
    .trim()
    .split(/[\s,;]+/)
    .map(Number)
    .filter(n => !isNaN(n))

  if (nums.length === 4) {
    return [
      [mod(nums[0], 26), mod(nums[1], 26)],
      [mod(nums[2], 26), mod(nums[3], 26)],
    ]
  } else if (nums.length === 9) {
    return [
      [mod(nums[0], 26), mod(nums[1], 26), mod(nums[2], 26)],
      [mod(nums[3], 26), mod(nums[4], 26), mod(nums[5], 26)],
      [mod(nums[6], 26), mod(nums[7], 26), mod(nums[8], 26)],
    ]
  }
  throw new Error('Key must be 4 numbers (2x2) or 9 numbers (3x3), separated by spaces or commas')
}

function matVecMul(matrix: number[][], vec: number[]): number[] {
  const n = matrix.length
  const result: number[] = []
  for (let i = 0; i < n; i++) {
    let sum = 0
    for (let j = 0; j < n; j++) {
      sum += matrix[i][j] * vec[j]
    }
    result.push(mod(sum, 26))
  }
  return result
}

export function hillEncrypt(plaintext: string, keyStr: string): string {
  const matrix = parseKeyMatrix(keyStr)
  const n = matrix.length
  let clean = cleanText(plaintext)

  // Pad with X if needed
  while (clean.length % n !== 0) {
    clean += 'X'
  }

  let result = ''
  for (let i = 0; i < clean.length; i += n) {
    const block = []
    for (let j = 0; j < n; j++) {
      block.push(clean.charCodeAt(i + j) - 65)
    }
    const encrypted = matVecMul(matrix, block)
    for (const val of encrypted) {
      result += String.fromCharCode(val + 65)
    }
  }
  return result
}

export function hillDecrypt(ciphertext: string, keyStr: string): string {
  const matrix = parseKeyMatrix(keyStr)
  const n = matrix.length

  let inv: number[][] | null
  if (n === 2) {
    inv = inverse2x2(matrix)
  } else if (n === 3) {
    inv = inverse3x3(matrix)
  } else {
    throw new Error('Only 2x2 and 3x3 matrices supported')
  }

  if (!inv) {
    throw new Error('Key matrix is not invertible mod 26. The determinant must be coprime with 26.')
  }

  let clean = cleanText(ciphertext)
  while (clean.length % n !== 0) {
    clean += 'X'
  }

  let result = ''
  for (let i = 0; i < clean.length; i += n) {
    const block = []
    for (let j = 0; j < n; j++) {
      block.push(clean.charCodeAt(i + j) - 65)
    }
    const decrypted = matVecMul(inv, block)
    for (const val of decrypted) {
      result += String.fromCharCode(val + 65)
    }
  }
  return result
}

export function getInverseMatrix(keyStr: string): number[][] | null {
  try {
    const matrix = parseKeyMatrix(keyStr)
    const n = matrix.length
    if (n === 2) return inverse2x2(matrix)
    if (n === 3) return inverse3x3(matrix)
    return null
  } catch {
    return null
  }
}
