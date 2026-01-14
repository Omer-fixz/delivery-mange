import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'لوحة تحكم مسؤول التوصيل - وصلني',
  description: 'نظام إدارة عمليات التوصيل والمناديب',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-gray-50 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}