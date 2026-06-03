import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

/** Newsletter-first platform: editorial + intelligence routes are public (no paywall). */
const isPublicRoute = createRouteMatcher([
  '/',
  '/about',
  '/pricing',
  '/warehouse',
  '/reit',
  '/property',
  '/intelligence(.*)',
  '/newsletter(.*)',
  '/reports(.*)',
  '/privacy',
  '/terms',
  '/api/public(.*)',
])

export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) {
    auth().protect()
  }
})

export const config = {
  matcher: [
    '/((?!.+\\.[\\w]+$|_next).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
}
