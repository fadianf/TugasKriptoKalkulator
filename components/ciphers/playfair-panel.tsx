'use client'

import { useState } from 'react'
import { playfairEncrypt, playfairDecrypt, getPlayfairMatrix } from '@/lib/ciphers/playfair'
import { Lock, Unlock, Copy, RotateCcw, Grid3X3 } from 'lucide-react'

export function PlayfairCipher() {
  const [plaintext, setPlaintext] = useState('')
  const [key, setKey] = useState('')
  const [result, setResult] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [copied, setCopied] = useState(false)
  const [showMatrix, setShowMatrix] = useState(false)

  const matrix = key ? getPlayfairMatrix(key) : getPlayfairMatrix('KEYWORD')

  const handleProcess = () => {
    if (!key.trim()) return
    try {
      if (mode === 'encrypt') {
        setResult(playfairEncrypt(plaintext, key))
      } else {
        setResult(playfairDecrypt(plaintext, key))
      }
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
    setKey('')
    setResult('')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Formula / Rules */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 font-mono text-sm">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{'Rules'}</div>
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-primary">{'Same row -> shift right (encrypt) / left (decrypt)'}</span>
          <span className="text-accent">{'Same col -> shift down (encrypt) / up (decrypt)'}</span>
          <span className="text-foreground">{'Rectangle -> swap columns'}</span>
          <span className="text-muted-foreground">{'I/J share position | Pairs padded with X'}</span>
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

      {/* Key input */}
      <div className="flex flex-col gap-2">
        <label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {'>'} Key (alphabetic)
        </label>
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="e.g. TEKKOM"
          className="rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
      </div>

      {/* 5x5 Matrix visualization */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setShowMatrix(!showMatrix)}
          className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
        >
          <Grid3X3 className="size-3.5" />
          {showMatrix ? 'Hide' : 'Show'} 5x5 Matrix
        </button>
        {showMatrix && (
          <div className="rounded-lg border border-border bg-secondary/30 p-3">
            <div className="grid grid-cols-5 gap-1">
              {matrix.flat().map((ch, i) => (
                <div
                  key={i}
                  className="flex size-9 items-center justify-center rounded border border-border bg-background font-mono text-sm text-primary"
                >
                  {ch}
                </div>
              ))}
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
