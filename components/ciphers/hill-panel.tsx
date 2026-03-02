'use client'

import { useState } from 'react'
import { hillEncrypt, hillDecrypt, parseKeyMatrix, getInverseMatrix } from '@/lib/ciphers/hill'
import { Lock, Unlock, Copy, RotateCcw, Grid3X3 } from 'lucide-react'

export function HillCipher() {
  const [plaintext, setPlaintext] = useState('')
  const [keyStr, setKeyStr] = useState('6 24 1 13')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [copied, setCopied] = useState(false)
  const [showMatrix, setShowMatrix] = useState(true)

  let keyMatrix: number[][] | null = null
  let inverseMatrix: number[][] | null = null
  try {
    keyMatrix = parseKeyMatrix(keyStr)
    inverseMatrix = getInverseMatrix(keyStr)
  } catch {
    // Invalid key
  }

  const handleProcess = () => {
    setError('')
    try {
      if (mode === 'encrypt') {
        setResult(hillEncrypt(plaintext, keyStr))
      } else {
        setResult(hillDecrypt(plaintext, keyStr))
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
    setKeyStr('6 24 1 13')
    setResult('')
    setError('')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Formula */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 font-mono text-sm">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{'Formula'}</div>
        <div className="text-primary">{'E(P) = K \u00D7 P mod 26'}</div>
        <div className="text-accent">{'D(C) = K\u207B\u00B9 \u00D7 C mod 26'}</div>
        <div className="mt-2 text-xs text-muted-foreground">
          {'det(K) must be coprime with 26'}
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

      {/* Key matrix input */}
      <div className="flex flex-col gap-2">
        <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {'>'} Key Matrix (space/comma separated)
        </label>
        <input
          type="text"
          value={keyStr}
          onChange={(e) => setKeyStr(e.target.value)}
          placeholder="e.g. 6 24 1 13 (2x2) or 9 numbers for 3x3"
          className="rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
        <span className="font-mono text-xs text-muted-foreground">
          4 numbers = 2x2 matrix | 9 numbers = 3x3 matrix
        </span>
      </div>

      {/* Matrix visualization */}
      {keyMatrix && (
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setShowMatrix(!showMatrix)}
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <Grid3X3 className="size-3.5" />
            {showMatrix ? 'Hide' : 'Show'} Key Matrix
          </button>
          {showMatrix && (
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-secondary/30 p-3">
                <div className="mb-2 font-mono text-xs text-muted-foreground">K =</div>
                <div className="flex flex-col gap-1">
                  {keyMatrix.map((row, r) => (
                    <div key={r} className="flex gap-1">
                      {row.map((val, c) => (
                        <div
                          key={c}
                          className="flex size-9 items-center justify-center rounded border border-border bg-background font-mono text-sm text-primary"
                        >
                          {val}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              {inverseMatrix && (
                <div className="rounded-lg border border-accent/30 bg-accent/5 p-3">
                  <div className="mb-2 font-mono text-xs text-muted-foreground">{'K\u207B\u00B9 ='}</div>
                  <div className="flex flex-col gap-1">
                    {inverseMatrix.map((row, r) => (
                      <div key={r} className="flex gap-1">
                        {row.map((val, c) => (
                          <div
                            key={c}
                            className="flex size-9 items-center justify-center rounded border border-accent/30 bg-background font-mono text-sm text-accent"
                          >
                            {val}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!inverseMatrix && (
                <div className="flex items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  <span className="font-mono text-xs text-destructive">Not invertible mod 26</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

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
