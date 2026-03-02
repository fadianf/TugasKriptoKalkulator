'use client'

import { useState } from 'react'
import { vigenereEncrypt, vigenereDecrypt } from '@/lib/ciphers/vigenere'
import { Lock, Unlock, Copy, RotateCcw } from 'lucide-react'

export function VigenereCipher() {
  const [plaintext, setPlaintext] = useState('')
  const [key, setKey] = useState('')
  const [result, setResult] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [copied, setCopied] = useState(false)

  const handleProcess = () => {
    if (!key.trim()) return
    try {
      if (mode === 'encrypt') {
        setResult(vigenereEncrypt(plaintext, key))
      } else {
        setResult(vigenereDecrypt(plaintext, key))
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
      {/* Formula display */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 font-mono text-sm">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{'Formula'}</div>
        <div className="text-primary">
          {'E(x) = (x'}<sub>{'i'}</sub>{' + k'}<sub>{'i'}</sub>{') mod 26'}
        </div>
        <div className="text-accent">
          {'D(x) = (x'}<sub>{'i'}</sub>{' - k'}<sub>{'i'}</sub>{') mod 26'}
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
          placeholder="e.g. FADIA"
          className="rounded-lg border border-border bg-secondary/30 px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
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
