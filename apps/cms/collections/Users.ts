import type { CollectionConfig } from 'payload'
import { isAdmin, isAuthenticated } from './access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 7200, // 2 hours
    verify: false,
    maxLoginAttempts: 5,
    lockTime: 600 * 1000, // 10 minutes lockout
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    },
    forgotPassword: {
      expiration: 3600, // 1 hour
    },
  },
  admin: {
    useAsTitle: 'email',
    description: 'Editorial team accounts with role-based access control',
    group: 'Administration',
    defaultColumns: ['email', 'role', 'createdAt'],
    // Only super_admin can see the users list
    hidden: ({ user }: any) => user?.role !== 'super_admin' && user?.role !== 'admin',
  },
  access: {
    read: isAuthenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'full_name',
      type: 'text',
      admin: { description: 'Display name of this team member' },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'data_entry',
      options: [
        {
          label: '👑 Super Admin — Full god-mode access',
          value: 'super_admin',
        },
        {
          label: '🛡️ Admin — Manage all content & users',
          value: 'admin',
        },
        {
          label: '✍️ Editor — Create & publish editorial content',
          value: 'editor',
        },
        {
          label: '📊 Data Entry — REIT & Infra data entry only',
          value: 'data_entry',
        },
      ],
      admin: {
        description: 'Access level determines what this user can view and edit',
      },
    },
    {
      name: 'department',
      type: 'select',
      options: [
        { label: 'Editorial', value: 'Editorial' },
        { label: 'Research & Analytics', value: 'Research' },
        { label: 'Data Operations', value: 'Data Ops' },
        { label: 'Technology', value: 'Technology' },
        { label: 'Management', value: 'Management' },
      ],
    },
    {
      name: 'is_active',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Uncheck to suspend this users access without deleting account' },
    },
    {
      name: 'last_login',
      type: 'date',
      admin: {
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: 'Internal notes about this user account (not visible to the user)',
      },
    },
  ],
  hooks: {
    afterLogin: [
      async ({ req, user, token }: any) => {
        // Update last_login timestamp on every successful login
        try {
          await req.payload.update({
            collection: 'users',
            id: user.id,
            data: { last_login: new Date().toISOString() },
          })
        } catch (_) {}
      },
    ],
  },
}
