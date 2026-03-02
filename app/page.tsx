'use client'

import { useState, useEffect, useRef } from 'react'
import { Shield, Terminal, Binary, Hash, KeyRound } from 'lucide-react'
import { VigenereCipher } from '@/components/ciphers/vigenere-panel'
import { AffineCipher } from '@/components/ciphers/affine-panel'
import { PlayfairCipher } from '@/components/ciphers/playfair-panel'
import { HillCipher } from '@/components/ciphers/hill-panel'
import { EnigmaCipher } from '@/components/ciphers/enigma-panel'

const CIPHERS = [
  {
    id: 'vigenere',
    name: 'Vigenere',
    icon: KeyRound,
    description: 'Polyalphabetic substitution cipher',
    tag: 'SUBSTITUTION',
  },
  {
    id: 'affine',
    name: 'Affine',
    icon: Hash,
    description: 'Mathematical encryption using modular arithmetic',
    tag: 'MATHEMATICAL',
  },
  {
    id: 'playfair',
    name: 'Playfair',
    icon: Binary,
    description: 'Digraph substitution with 5x5 matrix',
    tag: 'DIGRAPH',
  },
  {
    id: 'hill',
    name: 'Hill',
    icon: Terminal,
    description: 'Linear algebra-based polygraphic cipher',
    tag: 'MATRIX',
  },
  {
    id: 'enigma',
    name: 'Enigma',
    icon: Shield,
    description: 'WWII rotor machine simulation',
    tag: 'ROTOR MACHINE',
  },
]

function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+=-*/%<>{}[]()#&@!?'
    const fontSize = 14
    const columns = Math.floor(canvas.width / fontSize)
    const drops: number[] = new Array(columns).fill(1)

    const draw = () => {
      ctx.fillStyle = 'rgba(18, 18, 30, 0.06)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.font = `${fontSize}px monospace`

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize

        // Green with varying opacity
        const opacity = Math.random() * 0.15 + 0.03
        ctx.fillStyle = `rgba(100, 220, 150, ${opacity})`
        ctx.fillText(text, x, y)

        if (y > canvas.height && Math.random() > 0.985) {
          drops[i] = 0
        }
        drops[i]++
      }
    }

    const interval = setInterval(draw, 60)

    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  )
}

export default function CryptoCalculator() {
  const [activeCipher, setActiveCipher] = useState('vigenere')

  const renderCipherPanel = () => {
    switch (activeCipher) {
      case 'vigenere': return <VigenereCipher />
      case 'affine': return <AffineCipher />
      case 'playfair': return <PlayfairCipher />
      case 'hill': return <HillCipher />
      case 'enigma': return <EnigmaCipher />
      default: return <VigenereCipher />
    }
  }

  const activeInfo = CIPHERS.find((c) => c.id === activeCipher)

  return (
    <div className="relative min-h-screen bg-background">
      <MatrixRain />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4 md:px-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                <Shield className="size-5 text-primary" />
              </div>
              <div>
                <h1 className="font-mono text-lg font-bold tracking-tight text-foreground">
                  CryptoChiper
                </h1>
              </div>
            </div>
            <div className="ml-auto hidden items-center gap-2 md:flex">
              <span className="rounded border border-primary/20 bg-primary/5 px-2 py-0.5 font-mono text-xs text-primary">
                Kalkulator Kripto
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            {/* Sidebar - Cipher selector */}
            <nav className="flex flex-row gap-2 overflow-x-auto lg:w-64 lg:flex-col lg:overflow-visible" aria-label="Cipher selection">
              {CIPHERS.map((cipher) => {
                const Icon = cipher.icon
                const isActive = activeCipher === cipher.id
                return (
                  <button
                    key={cipher.id}
                    onClick={() => setActiveCipher(cipher.id)}
                    className={`flex min-w-fit flex-col items-start gap-1 rounded-lg border p-3 text-left font-mono transition-all lg:w-full ${
                      isActive
                        ? 'border-primary/50 bg-primary/10 glow-border'
                        : 'border-border bg-card/50 hover:border-primary/30 hover:bg-card/80'
                    }`}
                  >
                    <div className="flex w-full items-center gap-2">
                      <Icon className={`size-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-foreground'}`}>
                        {cipher.name}
                      </span>
                      <span className={`ml-auto rounded px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? 'bg-primary/20 text-primary'
                          : 'bg-secondary text-muted-foreground'
                      }`}>
                        {cipher.tag}
                      </span>
                    </div>
                    <span className="hidden text-xs text-muted-foreground lg:block">
                      {cipher.description}
                    </span>
                  </button>
                )
              })}
            </nav>

            {/* Cipher panel */}
            <div className="flex-1">
              <div className="rounded-xl border border-border bg-card/60 backdrop-blur-sm">
                {/* Panel header */}
                <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                  <div className="flex gap-1.5">
                    <span className="size-3 rounded-full bg-destructive/80" />
                    <span className="size-3 rounded-full bg-accent/80" />
                    <span className="size-3 rounded-full bg-primary/80" />
                  </div>
                  <div className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
                    <span className="text-primary">~</span>
                    <span>/</span>
                    <span className="text-foreground">{activeInfo?.name.toLowerCase()}</span>
                    <span className="text-muted-foreground">.cipher</span>
                  </div>
                </div>

                {/* Panel content */}
                <div className="p-5 md:p-6">
                  {renderCipherPanel()}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-background/60 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
            <span className="font-mono text-xs text-muted-foreground">
              {'@2026 '} Fadia Nur Fatimah
            </span>
            <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
              <span>Vigenere</span>
              <span className="text-border">|</span>
              <span>Affine</span>
              <span className="text-border">|</span>
              <span>Playfair</span>
              <span className="text-border">|</span>
              <span>Hill</span>
              <span className="text-border">|</span>
              <span>Enigma</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
