import { Card, Skill } from '../types/api';
import { backOf, frontOf } from './cardFaces';
import { skillSound } from './skillSounds';

// A skill in a card's shape, for the parts that teach and ask cards.
export const skillCard = ({ key, fields }: Skill): Card => {
  const { word, translate, spelling, example } = fields;
  return {
    id: key,
    content: {
      front: frontOf({ example: example.sentence }),
      back: backOf({ word, translate, spelling }),
    },
    fields,
    audioUrl: skillSound(key),
  };
};
