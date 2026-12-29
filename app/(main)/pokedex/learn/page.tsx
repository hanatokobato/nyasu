'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useSkills } from '@/hooks/pokedex/useSkills';
import { skillCard } from '@/lib/skillCard';
import { Card } from '@/types/api';
import LearnRound from '../../cards/components/LearnRound';

// One skill of one Pokémon: /pokedex/learn?pokemon=25&skill=thunderbolt
const LearnSkill = () => {
  const router = useRouter();
  const params = useSearchParams();
  const pokemonId = Number(params.get('pokemon'));
  const key = params.get('skill');
  const pokemonWindow = `/pokedex?pokemon=${pokemonId}`;
  const { loadSkills, learnSkill } = useSkills();
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    let active = true;
    loadSkills(pokemonId)
      // The API has no skills for a Pokémon that isn't caught.
      .catch(() => [])
      .then((skills) => {
        if (!active) return;
        const skill = skills.find((s) => s.key === key);
        if (!skill) router.replace('/pokedex');
        else if (skill.state !== 'locked') router.replace(pokemonWindow);
        else setCards([skillCard(skill)]);
      });
    return () => {
      active = false;
    };
  }, [loadSkills, router, pokemonId, key, pokemonWindow]);

  const storeSkill = useCallback(
    async ([learned]: string[]) => {
      await learnSkill(learned);

      // Without it, Next's client cache can show home from before the save.
      router.refresh();
      router.replace(pokemonWindow);
    },
    [router, learnSkill, pokemonWindow]
  );

  return <LearnRound cards={cards} explain={false} onEnd={storeSkill} />;
};

export default LearnSkill;
