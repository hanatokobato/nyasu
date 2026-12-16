import NyasuImage from './NyasuImage';
import Wordmark from './Wordmark';

const AuthCard = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative mx-auto w-full max-w-[400px] rounded-hero bg-white px-6 pb-8 pt-14 text-navy shadow-card">
      <NyasuImage
        size={96}
        alt=""
        className="absolute -top-12 left-1/2 -translate-x-1/2"
      />
      <Wordmark className="mb-6 block text-center text-3xl text-navy" />
      {children}
    </div>
  );
};

export default AuthCard;
