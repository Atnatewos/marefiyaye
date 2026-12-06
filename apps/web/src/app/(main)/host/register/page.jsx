// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Host Registration Page
//  * Path: apps/web/src/app/(main)/host/register/page.jsx
//  *
//  * Purpose:
//  *   Server-rendered entry point for users to become hosts. Requires auth.
//  *   Redirects to /host/dashboard if the user is already a host.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { redirect } from 'next/navigation';
// import { getCurrentUser, serverFetch } from '@/lib/auth-server.js';
// import HostRegisterClient from './_HostRegisterClient.jsx';

// export const metadata = {
//   title: 'Become a Host — MAREFIYAYE',
// };

// export default async function HostRegisterPage() {
//   const { user } = await getCurrentUser();
//   if (!user) redirect('/login?next=/host/register');

//   /* If the user already has a host profile, send them to the dashboard */
//   const { data: hostData } = await serverFetch('/host/me');
//   if (hostData?.host) redirect('/host/dashboard');

//   return <HostRegisterClient />;
// }


























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Host Registration Page
 * Path: apps/web/src/app/(main)/host/register/page.jsx
 *
 * Purpose:
 *   Server-rendered entry point for users to become hosts. Requires auth.
 *   Redirects to /host/dashboard if the user is already a host. Metadata
 *   brand suffix derives from the shared platform config.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect } from 'next/navigation';
import { getCurrentUser, serverFetch } from '@/lib/auth-server.js';
import { platformConfig } from '@marefiyaye/shared/platform';
import HostRegisterClient from './_HostRegisterClient.jsx';

export const metadata = {
  title: `Become a Host — ${platformConfig.identity.name}`,
};

export default async function HostRegisterPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect('/login?next=/host/register');

  /* If the user already has a host profile, send them to the dashboard */
  const { data: hostData } = await serverFetch('/host/me');
  if (hostData?.host) redirect('/host/dashboard');

  return <HostRegisterClient />;
}