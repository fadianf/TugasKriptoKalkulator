'use client'

import { useState } from 'react'
import { affineEncrypt, affineDecrypt, getValidAValues, isValidA } from '@/lib/ciphers/affine'
import { Lock, Unlock, Copy, RotateCcw } from 'lucide-react'

export function AffineCipher() {
  const [plaintext, setPlaintext] = useState('')
  const [a, setA] = useState(5)
  const [b, setB] = useState(8)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [copied, setCopied] = useState(false)

  const validAValues = getValidAValues()

  const handleProcess = () => {
    setError('')
    try {
      if (mode === 'encrypt') {
        setResult(affineEncrypt(plaintext, a, b))
      } else {
        setResult(affineDecrypt(plaintext, a, b))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setResult('')
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleReset = () => {
    setPlaintext('')
    setA(5)
    setB(8)
    setResult('')
    setError('')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Formula */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 font-mono text-sm">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{'Formula'}</div>
        <div className="text-primary">
          {'E(x) = ('}
          <span className="text-accent">{a}</span>
          {'x + '}
          <span className="text-accent">{b}</span>
          {') mod 26'}
        </div>
        <div className="text-accent">
          {'D(x) = a'}
          <sup>{'-1'}</sup>
          {'(x - '}
          <span className="text-primary">{b}</span>
          {') mod 26'}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          {'gcd(a, 26) = 1 required'}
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

      {/* Key inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {'>'} a (multiplier)
          </label>
          <select
            value={a}
            onChange={(e) => setA(Number(e.target.value))}
            className="rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            {validAValues.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          {!isValidA(a) && (
            <span className="font-mono text-xs text-destructive">gcd({a}, 26) must be 1</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {'>'} b (shift)
          </label>
          <input
            type="number"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
            min={0}
            max={25}
            className="rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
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

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 font-mono text-xs text-destructive">
          {error}
        </div>
      )}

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
