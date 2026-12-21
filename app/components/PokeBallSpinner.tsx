import PokeBall from './PokeBall';

// Loading spins; the catch moment's ball shakes instead.
const PokeBallSpinner = ({ size }: { size: number }) => (
  <div role="status" className="flex justify-center">
    <PokeBall size={size} className="animate-spin motion-reduce:animate-none" />
    <span className="sr-only">Đang tải...</span>
  </div>
);

export default PokeBallSpinner;
