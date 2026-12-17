import '../globals.scss';
import Header from '../components/Header';
import 'react-toastify/dist/ReactToastify.css';
import { NextAuthProvider } from '../providers';
import { beVietnamPro } from '../fonts';
import { siteMetadata } from '../siteMetadata';

export const metadata = siteMetadata;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className={beVietnamPro.className}>
        <NextAuthProvider>
          <Header />
          <div className="pt-16 max-lg:pt-14 min-h-screen bg-page text-navy">
            {children}
          </div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
