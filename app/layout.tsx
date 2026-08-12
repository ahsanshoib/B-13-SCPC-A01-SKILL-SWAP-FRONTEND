import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/components/ThemeProvider';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
// import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'SkillSwap — Learn a skill. Teach a skill.',
  description: 'A skill-exchange platform to teach and learn together.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
        <ThemeProvider>
          <AuthProvider>
            <Sidebar />
            <MobileNav />
            <div className="md:ml-60 flex flex-col min-h-screen pt-14 md:pt-0">
              <main className="flex-1 flex flex-col items-center px-4 sm:px-6 md:px-10 py-8 md:py-10 w-full">
                <div className="w-full max-w-5xl text-center">{children}</div>
              </main>
              {/* <Footer /> */}
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}