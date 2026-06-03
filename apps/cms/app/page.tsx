import { redirect } from 'next/navigation'

/**
 * CMS root page — immediately redirects to /admin
 * This ensures anyone visiting the CMS URL directly gets to the admin login.
 */
export default function Page() {
  redirect('/admin')
}
