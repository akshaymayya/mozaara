'use client'

import Link from 'next/link'
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '../auth/AuthComponents'
import { BrandLogo } from './BrandLogo'

const nav = [
  { href: '/newsletter', label: 'Newsletter' },
  { href: '/intelligence', label: 'Intelligence' },
  { href: '/reit', label: 'REIT Terminal' },
  { href: '/property', label: 'GIS' },
  { href: '/reports', label: 'Reports' },
  { href: '/about', label: 'About' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-primary)]/95 backdrop-blur-md border-b border-[var(--border-color)] px-6 md:px-12 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <BrandLogo variant="header" />

        <nav className="hidden lg:flex items-center gap-6 text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-wider font-bold">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[var(--text-primary)] transition"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-accent)] text-[9px] font-mono font-bold uppercase rounded-full">
            Free Access
          </span>
          <SignedOut>
            <SignInButton mode="modal">
              <button
                type="button"
                className="border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[10px] font-mono font-bold px-3 py-1.5 rounded transition"
              >
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button
                type="button"
                className="bg-[var(--text-accent)] text-white hover:opacity-90 text-[10px] font-mono font-bold px-3.5 py-1.5 rounded transition"
              >
                Join Dispatch
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="text-[10px] font-mono font-bold border border-[var(--border-color)] px-3 py-1.5 rounded bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] transition"
            >
              Dashboard
            </Link>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </header>
  )
}
