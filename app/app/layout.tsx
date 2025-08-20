import '../styles/globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'BIT AI Chatbot',
  description: 'AI chatbot for BIT kursų atrankai',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="lt">
      <body className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
