import { ReactNode } from 'react';
import { SKILL_PICTURE_CREDITS } from '@/lib/skillPictures';
import { SKILL_CREDITS } from '@/lib/skillSounds';

const HEADING = 'text-xl font-extrabold leading-snug';
const HEAD = 'px-5 py-3 text-left text-sm font-normal uppercase';
const ROW =
  'border-t border-line max-sm:block max-sm:px-4 max-sm:py-3 max-sm:first:border-t-0';
const CELL = 'px-5 py-3 text-sm max-sm:block max-sm:p-0';
const LINK = 'text-action-dark hover:underline';

const filePage = (site: string, file: string) =>
  `${site}/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;

// Too many columns for a phone: there, each row is a block.
const CreditTable = ({
  heads,
  children,
}: {
  heads: string[];
  children: ReactNode;
}) => (
  <div className="mt-4 overflow-hidden rounded-card bg-white shadow-card">
    <table className="w-full leading-normal max-sm:block">
      <thead className="max-sm:hidden">
        <tr>
          {heads.map((head) => (
            <th key={head} scope="col" className={HEAD}>
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-sm:block">{children}</tbody>
    </table>
  </div>
);

// The sound licences ask for the speaker's name, the licence and the changes
// made; the pictures say whose they are and what was changed.
const CreditsPage = () => (
  <div className="mx-auto max-w-3xl px-4 py-8 max-lg:py-5">
    <h1 className="text-[28px] font-extrabold leading-tight">
      Nguồn âm thanh và hình ảnh
    </h1>
    <section aria-labelledby="credits-sounds" className="mt-5">
      <h2 id="credits-sounds" className={HEADING}>
        Âm thanh
      </h2>
      <p className="mt-1 text-muted">
        Âm thanh kỹ năng là giọng đọc thật từ Wikimedia Commons. Các bản ghi đã
        được cắt khoảng lặng, chỉnh âm lượng và đổi sang MP3. Mỗi file giữ giấy
        phép của bản gốc.
      </p>
      <CreditTable heads={['Từ', 'Người đọc', 'Giấy phép', 'Bản gốc']}>
        {SKILL_CREDITS.map((credit) => (
          <tr key={credit.word} className={ROW}>
            <td lang="en" className={`${CELL} font-semibold`}>
              {credit.word}
            </td>
            <td className={CELL}>{credit.speaker}</td>
            <td className={`${CELL} sm:whitespace-nowrap`}>
              {credit.licence_url ? (
                <a href={credit.licence_url} className={LINK}>
                  {credit.licence}
                </a>
              ) : (
                credit.licence
              )}
            </td>
            <td className={`${CELL} [overflow-wrap:anywhere]`}>
              <a
                href={filePage('https://commons.wikimedia.org', credit.file)}
                className={LINK}
              >
                {credit.file}
              </a>
            </td>
          </tr>
        ))}
      </CreditTable>
    </section>
    <section aria-labelledby="credits-pictures" className="mt-8">
      <h2 id="credits-pictures" className={HEADING}>
        Hình ảnh
      </h2>
      <p className="mt-1 text-muted">
        Ảnh kỹ năng là ảnh chụp từ các game Pokémon, thuộc bản quyền của
        Nintendo, Creatures và GAME FREAK. Các ảnh đã được cắt và thu nhỏ.
      </p>
      <CreditTable heads={['Kỹ năng', 'Game', 'Bản gốc']}>
        {SKILL_PICTURE_CREDITS.map((credit) => (
          <tr key={credit.file} className={ROW}>
            <td lang="en" className={`${CELL} font-semibold`}>
              {credit.skill}
            </td>
            <td lang="en" className={CELL}>
              {credit.game}
            </td>
            <td className={`${CELL} [overflow-wrap:anywhere]`}>
              <a
                href={filePage('https://pokemon.fandom.com', credit.file)}
                className={LINK}
              >
                {credit.file}
              </a>
            </td>
          </tr>
        ))}
      </CreditTable>
    </section>
  </div>
);

export default CreditsPage;
