import { sum } from 'lodash';
import { GetApiV1LearningStatistic200ResponseDataWordLevels } from '@/types/api';

const levelColors = [
  'bg-level-1',
  'bg-level-2',
  'bg-level-3',
  'bg-level-4',
  'bg-level-5',
];

// A level with any words keeps at least this much of its track, so it never
// looks empty.
const MIN_WIDTH = 2;

// Each bar is its level's share of all the words: a full track means every
// word is at that level. With no words every bar stays empty.
export const levelWidths = (counts: number[]): number[] => {
  const total = sum(counts);
  return counts.map((count) =>
    count === 0 ? 0 : Math.max(MIN_WIDTH, Math.round((count / total) * 100))
  );
};

interface IProps {
  wordLevels: GetApiV1LearningStatistic200ResponseDataWordLevels;
}

const LevelBars = ({ wordLevels }: IProps) => {
  const counts = [
    wordLevels.level_1,
    wordLevels.level_2,
    wordLevels.level_3,
    wordLevels.level_4,
    wordLevels.level_5,
  ];
  const widths = levelWidths(counts);

  return (
    <div className="grow rounded-card bg-white p-5 shadow-card">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-extrabold">Cấp độ từ vựng</h2>
        <span className="text-sm font-semibold text-muted">
          {sum(counts)} từ
        </span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {counts.map((count, i) => (
          <li key={i} className="flex items-center gap-3">
            <span
              className={`w-14 shrink-0 rounded-full py-0.5 text-center text-xs font-extrabold text-white ${levelColors[i]}`}
            >
              Cấp {i + 1}
            </span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full ${levelColors[i]}`}
                style={{ width: `${widths[i]}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-sm font-semibold">
              {count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LevelBars;
