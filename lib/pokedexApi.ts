import { AxiosResponse } from 'axios';
import { GetApiV1PokedexToday200Response, PokedexToday } from '../types/api';
import { buildApiClient } from './apiClient';

const apiClient = buildApiClient();

// The game never breaks home: on any failure home just has no encounter card.
export const loadPokedexToday = async (
  authToken: string
): Promise<PokedexToday | null> => {
  try {
    const response: AxiosResponse<GetApiV1PokedexToday200Response> =
      await apiClient.getApiV1PokedexToday({
        headers: { Authorization: `Bearer ${authToken}` },
      });
    return response.data.data ?? null;
  } catch (err) {
    // The message only: an axios error carries the request's Authorization header.
    console.error(
      'Pokédex today failed:',
      err instanceof Error ? err.message : String(err)
    );
    return null;
  }
};
