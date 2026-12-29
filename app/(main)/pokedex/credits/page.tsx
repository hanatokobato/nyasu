import { SKILL_CREDITS } from '@/lib/skillSounds';

const HEAD = 'px-5 py-3 text-left text-sm font-normal uppercase';
const CELL = 'px-5 py-3 text-sm max-sm:block max-sm:p-0';
const LINK = 'text-action-dark hover:underline';

const commonsPage = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(
    file.replace(/ /g, '_')
  )}`;

// The licences ask for the speaker's name, the licence and the changes made.
const SoundCreditsPage = () => (
  <div className="mx-auto max-w-3xl px-4 py-8 max-lg:py-5">
    <h1 className="text-[28px] font-extrabold leading-tight">Nguồn âm thanh</h1>
    <p className="mt-1 text-muted">
      Âm thanh kỹ năng là giọng đọc thật từ Wikimedia Commons. Các bản ghi đã
      được cắt khoảng lặng, chỉnh âm lượng và đổi sang MP3. Mỗi file giữ giấy
      phép của bản gốc.
    </p>
    <div className="mt-4 overflow-hidden rounded-card bg-white shadow-card">
      {/* Four columns are too many for a phone: there, each sound is a block. */}
      <table className="w-full leading-normal max-sm:block">
        <thead className="max-sm:hidden">
          <tr>
            <th scope="col" className={HEAD}>
              Từ
            </th>
            <th scope="col" className={HEAD}>
              Người đọc
            </th>
            <th scope="col" className={HEAD}>
              Giấy phép
            </th>
            <th scope="col" className={HEAD}>
              Bản gốc
            </th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {SKILL_CREDITS.map((credit) => (
            <tr
              key={credit.word}
              className="border-t border-line max-sm:block max-sm:px-4 max-sm:py-3 max-sm:first:border-t-0"
            >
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
                <a href={commonsPage(credit.file)} className={LINK}>
                  {credit.file}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default SoundCreditsPage;
