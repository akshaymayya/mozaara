import type { Access, AccessArgs } from 'payload'

// ── ROLE DEFINITIONS ──────────────────────────────────────────────────────────
// super_admin : Full god-mode access to everything
// admin       : Manages all content + users (cannot delete users)
// editor      : Create & edit articles, reports, newsletter editions
// data_entry  : Can only create/edit REIT data and infra alerts
// ─────────────────────────────────────────────────────────────────────────────

export const isSuperAdmin: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(user && user.role === 'super_admin')

export const isAdmin: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(user && (user.role === 'admin' || user.role === 'super_admin'))

export const isAdminOrEditor: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(
    user &&
      (user.role === 'super_admin' ||
        user.role === 'admin' ||
        user.role === 'editor'),
  )

export const isAnyStaff: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(
    user &&
      (user.role === 'super_admin' ||
        user.role === 'admin' ||
        user.role === 'editor' ||
        user.role === 'data_entry'),
  )

export const isAuthenticated: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(user)

/**
 * Public read for versioned collections (articles, reports, newsletters).
 * Unauthenticated users only see published documents.
 */
export const isPublicRead: Access = ({ req: { user } }: AccessArgs) => {
  if (user) return true
  return {
    _status: { equals: 'published' },
  }
}

/**
 * Public read for collections without draft/publish versions
 * (REIT data, infra alerts, media, authors, homepage curation).
 */
export const isPublicReadOpen: Access = () => true

/**
 * Deny all public access — used for sensitive collections (Users)
 */
export const denyPublic: Access = ({ req: { user } }: AccessArgs) =>
  Boolean(user)
