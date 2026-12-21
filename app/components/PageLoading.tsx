import PokeBallSpinner from './PokeBallSpinner';

const PageLoading = () => (
  <div className="mx-auto max-w-xl animate-loading-reveal px-4 py-8">
    <PokeBallSpinner size={64} />
  </div>
);

export default PageLoading;
