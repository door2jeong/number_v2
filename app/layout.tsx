import type {Metadata, Viewport} from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/use-auth';

export const metadata: Metadata = {
  title: '숫최몇 (Number Up) - 궁극의 숫자 탭핑 게임',
  description: '당신의 한계는 어디까지? 극강의 중독성을 자랑하는 캐주얼 미니게임 숫최몇!',
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="ko">
      <body className="bg-[#050507] text-slate-200 antialiased overflow-hidden overscroll-none" suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
