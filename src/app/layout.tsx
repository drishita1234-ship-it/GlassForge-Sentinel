
import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GlassForge Sentinel | Industrial AI Monitoring',
  description: 'Cyberpunk factory monitoring system with predictive maintenance and GenAI remediation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground cyber-grid min-h-screen">
        {children}
      </body>
    </html>
  );
}
