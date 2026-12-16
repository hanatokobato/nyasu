import NyasuImage from '@/app/components/NyasuImage';
import { ActionLink } from '@/app/components/buttons/Button';

const WelcomeView = () => {
  return (
    <div className="flex flex-col items-center pt-6 text-center">
      <NyasuImage size={180} alt="" priority />
      <h1 className="mt-4 text-2xl font-extrabold">Học từ vựng cùng Nyasu</h1>
      <p className="mt-2 text-muted">
        Học một bộ từ mới để kích hoạt “Thời điểm vàng”: Nyasu sẽ nhắc bạn ôn
        tập đúng lúc.
      </p>
      <ActionLink href="/decks" className="mt-6 w-60">
        HỌC TỪ MỚI
      </ActionLink>
    </div>
  );
};

export default WelcomeView;
