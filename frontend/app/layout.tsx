import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { WalletProvider } from '@/components/providers/WalletProvider';
import { SocketProvider } from '@/components/providers/SocketProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BoredFi - Get Paid to Research Crypto',
  description: 'The trencher town square. Learn, vote, earn.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-darker text-white`}>
        <WalletProvider>
          <SocketProvider>
            {children}
          </SocketProvider>
        </WalletProvider>
      </body>
    </html>
  );
}

