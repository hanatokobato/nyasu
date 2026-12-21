import NyasuImage from './NyasuImage';

const PageLoading = () => (
  <div
    role="status"
    className="mx-auto flex max-w-xl animate-loading-reveal flex-col items-center px-4 py-8 text-center"
  >
    <NyasuImage
      size={120}
      alt=""
      className="animate-pulse motion-reduce:animate-none"
    />
    <p className="mt-4 font-bold text-muted">Đang tải...</p>
  </div>
);

export default PageLoading;
