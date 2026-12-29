'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useSkills } from '@/hooks/pokedex/useSkills';
import { skillCard } from '@/lib/skillCard';
import { Card, Skill, SkillResult } from '@/types/api';
import QuizRound, { QuizResult } from '../../review/components/QuizRound';

const skillResult = ({ id, firstTry, right }: QuizResult): SkillResult => ({
  key: id,
  first_try: firstTry,
  right,
});

// The due words of the skills, on their own: no battle, and none of the
// normal words.
const SkillReview = () => {
  const router = useRouter();
  const { loadSkillReviews, saveSkillResults } = useSkills();
  const [skills, setSkills] = useState<Skill[]>([]);
  // Kept as they came: a new array would start a new round.
  const [cards, setCards] = useState<Card[]>([]);
  const [choices, setChoices] = useState<Card[]>([]);

  useEffect(() => {
    let active = true;
    loadSkillReviews()
      .then((loaded) => {
        if (!active) return;
        if (loaded.skills.length === 0) {
          // The words were answered elsewhere, and the page with the button
          // is still in Next's client cache.
          router.refresh();
          router.replace('/pokedex');
          return;
        }
        setSkills(loaded.skills);
        setCards(loaded.skills.map(skillCard));
        setChoices(loaded.others.map(skillCard));
      })
      .catch(() => {
        if (active) router.replace('/pokedex');
      });
    return () => {
      active = false;
    };
  }, [loadSkillReviews, router]);

  const unlockedNote = ({ id }: Card) => {
    const skill = skills.find(({ key }) => key === id);
    return (
      skill?.state === 'learning' && (
        <>
          Đã mở kỹ năng <span lang="en">{skill.name}</span>!
        </>
      )
    );
  };

  const save = useCallback(
    async (results: QuizResult[]) => {
      await saveSkillResults(results.map(skillResult));

      // Without it, Next's client cache can show the Pokédex and home from
      // before the save.
      router.refresh();
    },
    [router, saveSkillResults]
  );

  // At once, so leaving in the middle keeps it. A failure needs no message:
  // the end of the round sends every word again, and each counts once.
  const storeRight = useCallback(
    (result: QuizResult) => {
      save([result]).catch(() => undefined);
    },
    [save]
  );

  const storeRound = useCallback(
    async (results: QuizResult[]) => {
      if (results.length > 0) await save(results);
      router.replace('/pokedex');
    },
    [router, save]
  );

  return (
    <QuizRound
      cards={cards}
      choices={choices}
      explain={false}
      rightNote={unlockedNote}
      onRight={storeRight}
      onEnd={storeRound}
    />
  );
};

export default SkillReview;
