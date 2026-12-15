import TurnOff from './components/TurnOff';

type Param = string | string[] | undefined;

// A repeated query parameter arrives as an array, which no valid link has.
const single = (value: Param) => (typeof value === 'string' ? value : '');

// A server component on purpose, like the confirm page: reading searchParams
// here makes Next render the page per request. A client page gets built as a
// static page, and in production its searchParams are empty.
const TurnOffPage = ({
  searchParams,
}: {
  searchParams: { user?: Param; token?: Param };
}) => (
  <TurnOff
    user={single(searchParams.user)}
    token={single(searchParams.token)}
  />
);

export default TurnOffPage;
