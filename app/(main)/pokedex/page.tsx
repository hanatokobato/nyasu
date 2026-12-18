import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { buildApiClient } from '@/lib/apiClient';
import { serverApiCall } from '@/lib/serverApi';
import { getServerSession } from 'next-auth';
import PokedexGrid from './components/PokedexGrid';

const apiClient = buildApiClient();

const getData = async () => {
  const session = await getServerSession(authOptions);
  if (!session) return undefined;

  const response = await serverApiCall(() =>
    apiClient.getApiV1Pokedex({
      headers: { Authorization: `Bearer ${session.user.auth_token}` },
    })
  );
  return response.data.data;
};

const PokedexPage = async () => {
  const dex = await getData();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 max-lg:py-5">
      {dex && <PokedexGrid dex={dex} />}
    </div>
  );
};

export default PokedexPage;
