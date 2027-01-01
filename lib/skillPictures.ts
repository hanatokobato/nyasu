import credits from '@/public/skills/credits.json';

export interface SkillPictureCredit {
  skill: string;
  game: string;
  // The original's file name on the Pokémon Wiki (Fandom).
  file: string;
}

const PICTURES: Record<string, SkillPictureCredit> = credits.pictures;

// undefined for a skill without a picture, whose row keeps an empty square.
export const skillPicture = (key: string): string | undefined =>
  PICTURES[key] && `/skills/${key}.webp`;

export const SKILL_PICTURE_CREDITS: SkillPictureCredit[] =
  Object.values(PICTURES);
