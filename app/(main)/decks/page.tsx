'use client';
import { useCallback, useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import DeckItem from './components/DeckItem';
import Link from 'next/link';
import { useDecks } from '../../../hooks/decks/useDecks';
import PokeBallSpinner from '@/app/components/PokeBallSpinner';

const Decks = () => {
  const { decks, currentPage, totalPage, loadDecks, loadMoreDecks } =
    useDecks();
  const [isLoading, setIsLoading] = useState(false);

  const initData = useCallback(async () => {
    setIsLoading(true);
    await loadDecks();
    setIsLoading(false);
  }, [loadDecks]);

  const loadNextPage = useCallback(
    () => loadMoreDecks(currentPage + 1),
    [currentPage, loadMoreDecks]
  );

  useEffect(() => {
    initData();
  }, [initData]);

  // No scroll event fires while the list fits on screen, so load more here.
  useEffect(() => {
    if (
      currentPage < totalPage &&
      document.documentElement.scrollHeight <= window.innerHeight
    ) {
      loadNextPage();
    }
  }, [currentPage, totalPage, loadNextPage]);

  return (
    <div className="mx-auto max-w-xl px-4 py-8 max-lg:py-5">
      <h1 className="mb-4 text-2xl font-extrabold">Bộ từ</h1>
      <InfiniteScroll
        dataLength={decks.length}
        next={loadNextPage}
        hasMore={currentPage < totalPage}
        loader={<PokeBallSpinner size={32} />}
        // The default overflow: auto clips the cards' shadows.
        style={{ overflow: 'visible' }}
      >
        {decks.map((deck) =>
          deck.has_unlearned_card ? (
            <Link
              href={`/cards?deck_id=${deck.id}`}
              key={deck.id}
              className="block"
            >
              <DeckItem deck={deck} />
            </Link>
          ) : (
            <DeckItem key={deck.id} deck={deck} />
          )
        )}
      </InfiniteScroll>
    </div>
  );
};

export default Decks;
