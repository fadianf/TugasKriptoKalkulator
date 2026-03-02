'use client'

import { useState } from 'react'
import {
  enigmaProcess,
  getAvailableRotors,
  getAvailableReflectors,
  type EnigmaConfig,
  DEFAULT_ENIGMA_CONFIG,
  ALPHABET,
} from '@/lib/ciphers/enigma'
import { Lock, Unlock, Copy, RotateCcw, Cog } from 'lucide-react'

export function EnigmaCipher() {
  const [plaintext, setPlaintext] = useState('')
  const [config, setConfig] = useState<EnigmaConfig>({ ...DEFAULT_ENIGMA_CONFIG })
  const [result, setResult] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [copied, setCopied] = useState(false)
  const [showConfig, setShowConfig] = useState(true)

  const rotors = getAvailableRotors()
  const reflectors = getAvailableReflectors()

  const handleProcess = () => {
    try {
      setResult(enigmaProcess(plaintext, config))
    } catch (err) {
      setResult(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleReset = () => {
    setPlaintext('')
    setConfig({ ...DEFAULT_ENIGMA_CONFIG })
    setResult('')
  }

  const updateRotor = (index: number, value: string) => {
    const newRotors = [...config.rotors] as [string, string, string]
    newRotors[index] = value
    setConfig({ ...config, rotors: newRotors })
  }

  const updatePosition = (index: number, value: string) => {
    const newPositions = [...config.rotorPositions] as [string, string, string]
    newPositions[index] = value
    setConfig({ ...config, rotorPositions: newPositions })
  }

  const updateRing = (index: number, value: string) => {
    const newRings = [...config.ringSettings] as [string, string, string]
    newRings[index] = value
    setConfig({ ...config, ringSettings: newRings })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Info */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 font-mono text-sm">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{'Enigma Chiper'}</div>
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-primary">{'3 Rotors + Reflector + Plugboard'}</span>
          <span className="text-accent">{'Symmetric: E(E(x)) = x (same settings)'}</span>
          <span className="text-muted-foreground">{'Double-stepping mechanism simulated'}</span>
        </div>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode('encrypt')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-sm transition-all ${
            mode === 'encrypt'
              ? 'border-primary bg-primary/10 text-primary glow-border'
              : 'border-border bg-secondary/30 text-muted-foreground hover:border-primary/50'
          }`}
        >
          <Lock className="size-4" />
          Encrypt
        </button>
        <button
          onClick={() => setMode('decrypt')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-sm transition-all ${
            mode === 'decrypt'
              ? 'border-accent bg-accent/10 text-accent accent-glow'
              : 'border-border bg-secondary/30 text-muted-foreground hover:border-accent/50'
          }`}
        >
          <Unlock className="size-4" />
          Decrypt
        </button>
      </div>

      {/* Machine config */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setShowConfig(!showConfig)}
          className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
        >
          <Cog className="size-3.5" />
          {showConfig ? 'Hide' : 'Show'} Machine Configuration
        </button>

        {showConfig && (
          <div className="rounded-lg border border-border bg-secondary/20 p-4">
            {/* Rotors */}
            <div className="mb-4">
              <div className="mb-2 font-mono text-xs text-muted-foreground">ROTORS (Left / Middle / Right)</div>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <select
                    key={`rotor-${i}`}
                    value={config.rotors[i]}
                    onChange={(e) => updateRotor(i, e.target.value)}
                    className="rounded-lg border border-border bg-secondary/30 px-3 py-2 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    {rotors.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                ))}
              </div>
            </div>

            {/* Rotor positions */}
            <div className="mb-4">
              <div className="mb-2 font-mono text-xs text-muted-foreground">ROTOR POSITIONS</div>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <select
                    key={`pos-${i}`}
                    value={config.rotorPositions[i]}
                    onChange={(e) => updatePosition(i, e.target.value)}
                    className="rounded-lg border border-border bg-secondary/30 px-3 py-2 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    {ALPHABET.split('').map((ch) => (
                      <option key={ch} value={ch}>{ch}</option>
                    ))}
                  </select>
                ))}
              </div>
            </div>

            {/* Ring settings */}
            <div className="mb-4">
              <div className="mb-2 font-mono text-xs text-muted-foreground">RING SETTINGS</div>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <select
                    key={`ring-${i}`}
                    value={config.ringSettings[i]}
                    onChange={(e) => updateRing(i, e.target.value)}
                    className="rounded-lg border border-border bg-secondary/30 px-3 py-2 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    {ALPHABET.split('').map((ch) => (
                      <option key={ch} value={ch}>{ch}</option>
                    ))}
                  </select>
                ))}
              </div>
            </div>

            {/* Reflector */}
            <div className="mb-4">
              <div className="mb-2 font-mono text-xs text-muted-foreground">REFLECTOR</div>
              <select
                value={config.reflector}
                onChange={(e) => setConfig({ ...config, reflector: e.target.value })}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {reflectors.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Plugboard */}
            <div>
              <div className="mb-2 font-mono text-xs text-muted-foreground">PLUGBOARD (letter pairs, e.g. AB CD EF)</div>
              <input
                type="text"
                value={config.plugboard}
                onChange={(e) => setConfig({ ...config, plugboard: e.target.value })}
                placeholder="e.g. AB CD EF GH"
                className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Input text */}
      <div className="flex flex-col gap-2">
        <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {'>'} {mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
        </label>
        <textarea
          value={plaintext}
          onChange={(e) => setPlaintext(e.target.value)}
          placeholder={mode === 'encrypt' ? 'Enter plaintext...' : 'Enter ciphertext...'}
          rows={4}
          className="rounded-lg border border-border bg-secondary/30 px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
        />
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleProcess}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-mono text-sm font-medium transition-all ${
            mode === 'encrypt'
              ? 'bg-primary text-primary-foreground hover:bg-primary/90 glow-border'
              : 'bg-accent text-accent-foreground hover:bg-accent/90 accent-glow'
          }`}
        >
          {mode === 'encrypt' ? <Lock className="size-4" /> : <Unlock className="size-4" />}
          {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
        </button>
        <button
          onClick={handleReset}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-muted-foreground transition-all hover:border-destructive hover:text-destructive"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {'>'} Result
          </label>
          <div className="group relative rounded-lg border border-primary/30 bg-primary/5 p-4">
            <pre className="whitespace-pre-wrap break-all font-mono text-sm text-primary">
              {result}
            </pre>
            <button
              onClick={handleCopy}
              className="absolute right-2 top-2 rounded-md border border-border bg-secondary/80 p-1.5 text-muted-foreground opacity-0 transition-all hover:text-primary group-hover:opacity-100"
            >
              <Copy className="size-3.5" />
            </button>
            {copied && (
              <span className="absolute right-2 top-2 rounded-md bg-primary px-2 py-1 font-mono text-xs text-primary-foreground">
                Copied!
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
