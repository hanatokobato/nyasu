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
    <html lang="en">
      <body className={beVietnamPro.className}>
        <NextAuthProvider>
          <div className="min-h-screen bg-navy bg-stripes">{children}</div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
