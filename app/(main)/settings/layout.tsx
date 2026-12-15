import SideBar from './components/SideBar';
import { ToastContainer } from 'react-toastify';

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full-minus-header max-lg:flex-col">
      <SideBar />
      <div className="container mx-auto pt-12 px-6 max-lg:pt-6 max-lg:px-4">
        {children}
        <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      </div>
    </div>
  );
}
