import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '天气日历订阅 - Weather Calendar',
  description:
    '在苹果日历中订阅天气预报，每天一目了然。支持西安等多个城市，每6小时自动刷新。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
