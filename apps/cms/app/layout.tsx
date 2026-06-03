import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mozaara Editorial CMS',
  description: 'Mozaara Internal Editorial Control Panel — Private Access Only',
  robots: {
    index: false,  // No search engine indexing of the admin
    follow: false,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
