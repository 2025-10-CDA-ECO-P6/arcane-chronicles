import { cookies } from 'next/headers';

import type { Metadata } from 'next';

import { Header } from '@/components/layout/Header/Header';
import { PageBody } from '@/components/layout/PageBody/PageBody';
import { ArcaneProvider } from '@/context/ArcaneContext';

import { getCurrentUser } from '@/lib/data/auth';
import { SIDEBAR_COOKIE, isSidebarOpenFromCookie } from '@/lib/config/sidebar';
import { cinzel, crimsonText, icons, inter } from '@/lib/config/fonts';
import '@/styles/globals.scss';

export const metadata: Metadata = {
  title: 'Arcane Chronicles',
  description: "Application web d'aide au Maître du Jeu pour Donjons & Dragons 5e.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const isSidebarOpen = isSidebarOpenFromCookie((await cookies()).get(SIDEBAR_COOKIE)?.value);

  return (
    <html
      lang="fr"
      className={`${cinzel.variable} ${inter.variable} ${crimsonText.variable} ${icons.variable}`}
    >
      <PageBody>
        <ArcaneProvider initialUser={user} initialSidebarOpen={isSidebarOpen}>
          <Header />
          <main>{children}</main>
        </ArcaneProvider>
      </PageBody>
    </html>
  );
}
