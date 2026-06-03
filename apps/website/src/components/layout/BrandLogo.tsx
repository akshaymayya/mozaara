import Image from 'next/image'
import Link from 'next/link'

type BrandLogoProps = {
  variant?: 'header' | 'footer' | 'hero'
  className?: string
  showWordmark?: boolean
}

const sizes = {
  header: { mark: 36, catifaalH: 28, catifaalW: 130 },
  footer: { mark: 44, catifaalH: 34, catifaalW: 158 },
  hero: { mark: 80, catifaalH: 40, catifaalW: 186 },
} as const

export function BrandLogo({
  variant = 'header',
  className = '',
  showWordmark = true,
}: BrandLogoProps) {
  const s = sizes[variant]

  return (
    <div
      className={`flex items-center gap-3 md:gap-4 ${className}`}
      aria-label="Mozaara by Catifaal systems"
    >
      <Link href="/" className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition">
        <span className="relative inline-flex items-center justify-center rounded-lg bg-[#0a0b0d] p-1.5 ring-1 ring-[var(--border-color)]">
          <Image
            src="/mozara-logo.png"
            alt="Mozaara"
            width={s.mark}
            height={s.mark}
            className="object-contain"
            priority={variant === 'header' || variant === 'hero'}
          />
        </span>
        {showWordmark && (
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="font-black tracking-[0.18em] text-[11px] md:text-xs text-[var(--text-primary)]">
              MOZAARA
            </span>
            <span className="text-[8px] md:text-[9px] font-mono text-[var(--text-secondary)] uppercase tracking-widest">
              Intelligence
            </span>
          </span>
        )}
      </Link>

      <span className="h-7 w-px bg-[var(--border-color)] shrink-0 hidden sm:block" aria-hidden />

      <Link
        href="/about"
        className="shrink-0 hover:opacity-90 transition rounded-md overflow-hidden"
        title="Catifaal systems"
      >
        <Image
          src="/catifaal-logo.png"
          alt="Catifaal systems"
          width={s.catifaalW}
          height={s.catifaalH}
          className="object-contain object-left"
          style={{ height: s.catifaalH, width: 'auto', maxHeight: s.catifaalH }}
        />
      </Link>
    </div>
  )
}
