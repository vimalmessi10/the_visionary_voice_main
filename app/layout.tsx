import type { Metadata, Viewport } from 'next'
import { AnalyticsConsent } from '@/components/analytics-consent'
import { NavigationProgress } from '@/components/navigation-progress'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL?.trim() || 'https://www.thevisionaryvoice.com'),
  title: 'The Visionary Voice | Ideas. Leadership. Impact.',
  description: 'Fresh perspectives on business, through the leaders and organizations shaping it.',
  applicationName: 'The Visionary Voice',
  openGraph: {
    type: 'website',
    siteName: 'The Visionary Voice',
    title: 'The Visionary Voice | Ideas. Leadership. Impact.',
    description: 'Global business perspectives on leadership, innovation and the people shaping industries.',
  },
  robots: { index: true, follow: true },
  verification: {
    google: '<meta name="google-site-verification" content="OTOicyECCUZmeTlsTu_4qHIlg_ShG29hopnBUkc3BHY" />',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F8F7F3',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <NavigationProgress />
        <AnalyticsConsent />
      </body>
    </html>
  )
}
