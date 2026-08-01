import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AstraSky — Book international flights',
  description:
    'Calm, high-trust flight booking with transparent fares, seat selection, and optional carbon offset.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-sky-200 selection:text-sky-950 min-h-screen relative">
        <div className="ambient-orb w-[420px] h-[420px] bg-sky-300/30 top-[-80px] left-[-60px]" />
        <div className="ambient-orb w-[360px] h-[360px] bg-cyan-200/40 bottom-[10%] right-[-40px]" />
        <div className="ambient-orb w-[280px] h-[280px] bg-teal-200/25 top-[40%] left-[35%]" />
        <div className="relative z-10 flex flex-col min-h-screen">{children}</div>
      </body>
    </html>
  );
}
