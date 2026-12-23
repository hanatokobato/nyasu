'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import PokeBallSpinner from '@/app/components/PokeBallSpinner';
import { useWordSearch, WordSearch } from '@/hooks/cards/useWordSearch';

// The API answers 400 to a longer search.
const MAX_SEARCH = 100;
// Asks once the admin stops typing for this long, not on every key.
const WAIT_MS = 400;

const HEAD =
  'border-b border-line px-5 py-3 text-left text-sm font-normal uppercase';
const CELL = 'border-b border-line px-5 py-4 text-sm [overflow-wrap:anywhere]';

const addressOf = (search: string) =>
  `/settings/words${search && `?q=${encodeURIComponent(search)}`}`;

const lineOf = (result: WordSearch) => {
  switch (result.state) {
    case 'empty':
      return 'Nhập từ tiếng Anh hoặc nghĩa tiếng Việt.';
    case 'searching':
      return '';
    case 'failed':
      return 'Không tìm được. Bạn thử lại nhé.';
    case 'found': {
      const { cards, total } = result;
      if (total === 0) return 'Không tìm thấy từ nào.';
      return total > cards.length
        ? `Hiện ${cards.length} trong ${total} từ. Gõ thêm để thu hẹp.`
        : `${total} từ`;
    }
  }
};

const Words = () => {
  const searchParams = useSearchParams();
  const [text, setText] = useState(searchParams.get('q') ?? '');
  // The text once the typing stops: what is asked and kept in the address.
  const [search, setSearch] = useState(text.trim());
  const { result, retry } = useWordSearch(search);

  useEffect(() => {
    const typed = text.trim();
    if (typed === search) return;
    const timer = setTimeout(() => {
      setSearch(typed);
      // Not router.replace: it asks the server for the page again and scrolls
      // to the top. Next's own state stays, or Back would reload the page.
      window.history.replaceState(window.history.state, '', addressOf(typed));
    }, WAIT_MS);
    return () => clearTimeout(timer);
  }, [text, search]);

  return (
    <div className="py-8 max-lg:py-0">
      <h2 className="text-2xl leading-tight">Tìm từ</h2>
      <input
        type="search"
        aria-label="Tìm từ"
        maxLength={MAX_SEARCH}
        spellCheck={false}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-4 w-full max-w-xl rounded-field border-2 border-line bg-white px-4 py-2 text-base text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy"
      />
      {/* Stays mounted, so screen readers read the line when it changes. */}
      <p role="status" className="mt-4 text-sm text-muted">
        {lineOf(result)}
      </p>
      {result.state === 'searching' && <PokeBallSpinner size={32} />}
      {result.state === 'failed' && (
        <button
          type="button"
          onClick={retry}
          className="mt-3 rounded bg-tint-orange px-4 py-2 font-bold text-action-dark"
        >
          Thử lại
        </button>
      )}
      {result.state === 'found' && result.cards.length > 0 && (
        <div className="mb-8 mt-3 overflow-hidden rounded-card bg-white shadow-card">
          <table className="w-full leading-normal">
            <thead>
              <tr>
                <th scope="col" className={HEAD}>
                  Từ
                </th>
                <th scope="col" className={HEAD}>
                  Nghĩa
                </th>
                <th scope="col" className={`${HEAD} max-sm:hidden`}>
                  Chủ đề
                </th>
              </tr>
            </thead>
            <tbody>
              {result.cards.map((card) => {
                const deckHref = `/settings/cards?deck_id=${card.deck_id}`;
                return (
                  <tr key={card.id}>
                    <td className={CELL}>
                      <Link
                        href={`/settings/cards/${card.id}`}
                        lang="en"
                        className="font-semibold text-action-dark hover:underline"
                      >
                        {card.word}
                      </Link>
                      <Link
                        href={deckHref}
                        className="mt-1 block text-xs text-muted hover:underline sm:hidden"
                      >
                        {card.deck_name}
                      </Link>
                    </td>
                    <td className={CELL}>{card.translate}</td>
                    <td className={`${CELL} max-sm:hidden`}>
                      <Link
                        href={deckHref}
                        className="text-muted hover:underline"
                      >
                        {card.deck_name}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Words;
