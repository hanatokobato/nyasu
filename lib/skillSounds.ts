import credits from '@/public/skills/credits.json';

interface SkillCredit {
  word: string;
  speaker: string;
  licence: string;
  // Empty for a file in the public domain.
  licence_url: string;
  // The original's file name on Wikimedia Commons.
  file: string;
}

const SOUNDS: Record<string, SkillCredit> = credits.sounds;

// undefined for a skill without a recording, which works like a card without
// audio.
export const skillSound = (key: string): string | undefined =>
  SOUNDS[key] && `/skills/${key}.mp3`;

export const SKILL_CREDITS: SkillCredit[] = Object.values(SOUNDS);
