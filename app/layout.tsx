import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Anime Wrapped 2026', description: 'Your anime year, wrapped.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
