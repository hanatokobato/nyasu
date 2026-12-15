import ConfirmEmail from './components/ConfirmEmail';

type Param = string | string[] | undefined;

// A repeated query parameter arrives as an array, which no valid link has.
const single = (value: Param) => (typeof value === 'string' ? value : '');

// A server component on purpose: reading searchParams here makes Next render
// the page per request. A client page gets built as a static page, and in
// production its searchParams are empty.
const ConfirmEmailPage = ({
  searchParams,
}: {
  searchParams: { user?: Param; token?: Param };
}) => (
  <ConfirmEmail
    user={single(searchParams.user)}
    token={single(searchParams.token)}
  />
);

export default ConfirmEmailPage;
