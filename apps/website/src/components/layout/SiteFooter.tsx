import Link from 'next/link'
import { BrandLogo } from './BrandLogo'

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] mt-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-3 gap-12">
        <div className="space-y-5">
          <BrandLogo variant="footer" showWordmark={false} />
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
            Cinematic commercial real estate intelligence — REIT terminal, infrastructure
            GIS, and institutional research dispatches. Built by{' '}
            <Link href="/about" className="text-[var(--text-accent)] hover:underline">
              Catifaal systems
            </Link>
            .
          </p>
        </div>
        <div className="space-y-3 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          <p className="text-[var(--text-primary)] font-bold">Platform</p>
          <Link href="/newsletter" className="block hover:text-[var(--text-accent)] transition">
            Newsletter
          </Link>
          <Link href="/reit" className="block hover:text-[var(--text-accent)] transition">
            REIT Data
          </Link>
          <Link href="/reports" className="block hover:text-[var(--text-accent)] transition">
            Reports
          </Link>
        </div>
        <div className="space-y-3 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          <p className="text-[var(--text-primary)] font-bold">Legal</p>
          <Link href="/privacy" className="block hover:text-[var(--text-accent)] transition">
            Privacy
          </Link>
          <Link href="/terms" className="block hover:text-[var(--text-accent)] transition">
            Terms
          </Link>
          <Link href="/about" className="block hover:text-[var(--text-accent)] transition">
            About Catifaal
          </Link>
        </div>
      </div>
      <div className="border-t border-[var(--border-color)] py-6 text-center text-[10px] font-mono text-[var(--text-secondary)]">
        © {new Date().getFullYear()} Mozaara Intelligence · Catifaal Standard
      </div>
    </footer>
  )
}
