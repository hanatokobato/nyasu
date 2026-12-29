import { useCallback } from 'react';
import { Skill, SkillResult } from '@/types/api';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const useSkills = () => {
  const loadSkills = useCallback(
    async (pokemonId: number): Promise<Skill[]> => {
      const response = await apiClient.getApiV1PokedexIdSkills(pokemonId);
      return response.data.data.skills;
    },
    []
  );

  const learnSkill = useCallback(async (key: string): Promise<void> => {
    await apiClient.postApiV1PokedexSkillsKey(key);
  }, []);

  // `others`: words for the wrong answers.
  const loadSkillReviews = useCallback(async (): Promise<{
    skills: Skill[];
    others: Skill[];
  }> => {
    const response = await apiClient.getApiV1PokedexSkillsReviews();
    return response.data.data;
  }, []);

  const saveSkillResults = useCallback(
    async (results: SkillResult[]): Promise<void> => {
      await apiClient.putApiV1PokedexSkillsReviews({ results });
    },
    []
  );

  return { loadSkills, learnSkill, loadSkillReviews, saveSkillResults };
};

export { useSkills };
