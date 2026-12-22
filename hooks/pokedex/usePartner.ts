import { useCallback } from 'react';
import { Partner } from '@/types/api';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const usePartner = () => {
  const pickPartner = useCallback(
    async (pokemonId: number): Promise<Partner> => {
      const response = await apiClient.putApiV1PokedexPartner({
        pokemon_id: pokemonId,
      });
      return response.data.data;
    },
    []
  );

  const evolvePartner = useCallback(
    async (
      pokemonId: number
    ): Promise<{ partner: Partner; new_in_pokedex: boolean }> => {
      const response = await apiClient.postApiV1PokedexPartnerEvolve({
        pokemon_id: pokemonId,
      });
      return response.data.data;
    },
    []
  );

  return { pickPartner, evolvePartner };
};

export { usePartner };
