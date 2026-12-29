import { AxiosResponse } from 'axios';
import {
  GetApiV1Cards200Response,
  GetApiV1PokedexToday200Response,
  PokedexToday,
} from '../types/api';
import { buildApiClient } from './apiClient';
import { Battle, BattlePage, battleFoe } from './battle';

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

// A slow answer counts as a failure, so the study page drops its battle slot.
export const BATTLE_LOAD_TIMEOUT_MS = 5000;

// In the browser: the client takes the session's token itself.
export const loadBattleFoe = async (page: BattlePage): Promise<Battle> => {
  const options = { timeout: BATTLE_LOAD_TIMEOUT_MS };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const [today, dueCount] = await Promise.race([
      Promise.all([
        apiClient
          .getApiV1PokedexToday(options)
          .then(
            (r: AxiosResponse<GetApiV1PokedexToday200Response>) =>
              r.data.data ?? null
          ),
        page === 'learning'
          ? apiClient
              .getApiV1LearningsReviews(options)
              .then(
                (r: AxiosResponse<GetApiV1Cards200Response>) =>
                  r.data.data?.cards?.length ?? null
              )
          : Promise.resolve(null),
      ]),
      // axios's timeout starts only after the client has the session's token.
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('Battle foe timed out')),
          BATTLE_LOAD_TIMEOUT_MS
        );
      }),
    ]);
    const foe = battleFoe(today, page, dueCount);
    const partner = foe && today?.partner;
    return {
      foe,
      partner: partner
        ? {
            id: partner.id,
            name: partner.name,
            shiny: partner.shiny,
            // An API older than the skills sends none.
            skills: partner.skills ?? [],
          }
        : null,
    };
  } catch (err) {
    console.error(
      'Battle foe failed:',
      err instanceof Error ? err.message : String(err)
    );
    return { foe: null, partner: null };
  } finally {
    clearTimeout(timer);
  }
};
