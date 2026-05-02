import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import { AuthProvider } from '@/contexts/auth-context';
import { Navbar } from '@/components/layout/navbar';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '哄哄模拟器 | 练习哄人的艺术',
    template: '%s | 哄哄模拟器',
  },
  description:
    '哄哄模拟器是一款游戏化的对话练习工具，让你在安全的环境中练习情绪沟通能力，成为哄人高手！',
  keywords: [
    '哄哄模拟器',
    '沟通练习',
    '情绪管理',
    '人际关系',
    '对话游戏',
    'AI对话',
  ],
  authors: [{ name: '哄哄模拟器 Team' }],
  generator: 'Coze Code',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
