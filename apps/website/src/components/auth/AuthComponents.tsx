'use client'

import React from 'react'
import { useConvexAuth } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'

export function SignedIn({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useConvexAuth()
  if (!isAuthenticated) return null
  return <>{children}</>
}

export function SignedOut({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useConvexAuth()
  if (isAuthenticated) return null
  return <>{children}</>
}

export function SignInButton({ children }: { children?: React.ReactNode; mode?: string }) {
  const { signIn } = useAuthActions()
  return (
    <div onClick={() => void signIn("google", { redirectTo: "/dashboard" })} className="cursor-pointer inline-block">
      {children || <button className="px-4 py-2 border rounded">Sign In</button>}
    </div>
  )
}

export function SignUpButton({ children }: { children?: React.ReactNode; mode?: string }) {
  const { signIn } = useAuthActions()
  return (
    <div onClick={() => void signIn("google", { redirectTo: "/dashboard" })} className="cursor-pointer inline-block">
      {children || <button className="px-4 py-2 bg-blue-600 text-white rounded">Sign Up</button>}
    </div>
  )
}

export function UserButton({ afterSignOutUrl = "/" }: { afterSignOutUrl?: string }) {
  const { signOut } = useAuthActions()
  return (
    <button 
      onClick={() => void signOut()}
      className="text-[10px] font-mono font-bold border border-[var(--border-color)] px-3 py-1.5 rounded bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] transition"
    >
      Sign Out
    </button>
  )
}
