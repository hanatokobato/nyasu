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
        {/* Not around the page: a session that arrives while the page is
            still hydrating makes React swap it for its loading view. */}
        <NextAuthProvider>
          <Header />
        </NextAuthProvider>
        <div className="pt-16 max-lg:pt-14 min-h-screen bg-page text-navy">
          {children}
        </div>
      </body>
    </html>
  );
}
