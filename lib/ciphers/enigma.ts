/**
 * Enigma Cipher - Simplified M3 simulation
 * Features:
 * - 3 rotors with configurable wiring
 * - Reflector (UKW-B)
 * - Ring settings
 * - Plugboard (Steckerbrett)
 * - Rotor stepping with double-stepping mechanism
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// Historical Enigma rotor wirings
const ROTOR_WIRINGS: Record<string, { wiring: string; notch: string }> = {
  I:   { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  II:  { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
  IV:  { wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
  V:   { wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' },
}

const REFLECTOR_WIRINGS: Record<string, string> = {
  'UKW-B': 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
  'UKW-C': 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
}

function charToNum(ch: string): number {
  return ch.charCodeAt(0) - 65
}

function numToChar(n: number): string {
  return String.fromCharCode(((n % 26) + 26) % 26 + 65)
}

class Rotor {
  wiring: number[]
  inverseWiring: number[]
  notch: number
  position: number
  ringSetting: number

  constructor(type: string, position: number = 0, ringSetting: number = 0) {
    const config = ROTOR_WIRINGS[type]
    if (!config) throw new Error(`Unknown rotor type: ${type}`)

    this.wiring = []
    this.inverseWiring = new Array(26)

    for (let i = 0; i < 26; i++) {
      this.wiring[i] = charToNum(config.wiring[i])
      this.inverseWiring[charToNum(config.wiring[i])] = i
    }

    this.notch = charToNum(config.notch)
    this.position = position
    this.ringSetting = ringSetting
  }

  forward(input: number): number {
    const shifted = (input + this.position - this.ringSetting + 26) % 26
    const output = this.wiring[shifted]
    return (output - this.position + this.ringSetting + 26) % 26
  }

  backward(input: number): number {
    const shifted = (input + this.position - this.ringSetting + 26) % 26
    const output = this.inverseWiring[shifted]
    return (output - this.position + this.ringSetting + 26) % 26
  }

  isAtNotch(): boolean {
    return this.position === this.notch
  }

  step(): void {
    this.position = (this.position + 1) % 26
  }
}

class Reflector {
  wiring: number[]

  constructor(type: string) {
    const wiringStr = REFLECTOR_WIRINGS[type]
    if (!wiringStr) throw new Error(`Unknown reflector type: ${type}`)

    this.wiring = []
    for (let i = 0; i < 26; i++) {
      this.wiring[i] = charToNum(wiringStr[i])
    }
  }

  reflect(input: number): number {
    return this.wiring[input]
  }
}

class Plugboard {
  mapping: number[]

  constructor(pairs: string) {
    this.mapping = Array.from({ length: 26 }, (_, i) => i)

    if (!pairs.trim()) return

    const pairList = pairs.toUpperCase().trim().split(/[\s,]+/)
    for (const pair of pairList) {
      if (pair.length !== 2) continue
      const a = charToNum(pair[0])
      const b = charToNum(pair[1])
      this.mapping[a] = b
      this.mapping[b] = a
    }
  }

  swap(input: number): number {
    return this.mapping[input]
  }
}

export interface EnigmaConfig {
  rotors: [string, string, string]
  rotorPositions: [string, string, string]
  ringSettings: [string, string, string]
  reflector: string
  plugboard: string
}

export const DEFAULT_ENIGMA_CONFIG: EnigmaConfig = {
  rotors: ['I', 'II', 'III'],
  rotorPositions: ['A', 'A', 'A'],
  ringSettings: ['A', 'A', 'A'],
  reflector: 'UKW-B',
  plugboard: '',
}

export function getAvailableRotors(): string[] {
  return Object.keys(ROTOR_WIRINGS)
}

export function getAvailableReflectors(): string[] {
  return Object.keys(REFLECTOR_WIRINGS)
}

export function enigmaProcess(text: string, config: EnigmaConfig): string {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, '')

  // Create rotors (right to left: rotor3, rotor2, rotor1)
  const rotor1 = new Rotor(
    config.rotors[0],
    charToNum(config.rotorPositions[0]),
    charToNum(config.ringSettings[0])
  )
  const rotor2 = new Rotor(
    config.rotors[1],
    charToNum(config.rotorPositions[1]),
    charToNum(config.ringSettings[1])
  )
  const rotor3 = new Rotor(
    config.rotors[2],
    charToNum(config.rotorPositions[2]),
    charToNum(config.ringSettings[2])
  )

  const reflector = new Reflector(config.reflector)
  const plugboard = new Plugboard(config.plugboard)

  let result = ''

  for (let i = 0; i < clean.length; i++) {
    // Stepping mechanism (with double-stepping)
    if (rotor2.isAtNotch()) {
      rotor2.step()
      rotor1.step()
    } else if (rotor3.isAtNotch()) {
      rotor2.step()
    }
    rotor3.step()

    let signal = charToNum(clean[i])

    // Plugboard
    signal = plugboard.swap(signal)

    // Forward through rotors (right to left)
    signal = rotor3.forward(signal)
    signal = rotor2.forward(signal)
    signal = rotor1.forward(signal)

    // Reflector
    signal = reflector.reflect(signal)

    // Backward through rotors (left to right)
    signal = rotor1.backward(signal)
    signal = rotor2.backward(signal)
    signal = rotor3.backward(signal)

    // Plugboard
    signal = plugboard.swap(signal)

    result += numToChar(signal)
  }

  return result
}

// Enigma is symmetric: encrypt and decrypt are the same operation
export const enigmaEncrypt = enigmaProcess
export const enigmaDecrypt = enigmaProcess

export { ALPHABET }
