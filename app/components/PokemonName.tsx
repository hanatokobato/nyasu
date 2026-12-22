interface IProps {
  name?: string;
  shiny?: boolean;
  className?: string;
}

// Its picture shows a shiny one's ✨; the words are for screen readers.
const PokemonName = ({ name, shiny, className }: IProps) => (
  <>
    <span lang="en" className={className}>
      {name}
    </span>
    {shiny && <span className="sr-only"> lấp lánh</span>}
  </>
);

export default PokemonName;
