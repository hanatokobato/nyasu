'use client';
import { useCallback, useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import DeckItem from './components/DeckItem';
import Link from 'next/link';
import { useDecks } from '../../../hooks/decks/useDecks';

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
    <div className="flex bg-slate-100 min-h-full-minus-header">
      <div className="flex-auto w-1/4 max-lg:hidden"></div>
      <div className="flex-auto w-1/2 bg-white max-lg:w-full">
        <div className="flex justify-center flex-wrap mx-6 mt-2 max-lg:mx-4">
          <div className="w-9/12 mt-10 max-lg:w-full max-lg:max-w-xl max-lg:mt-6">
            <InfiniteScroll
              dataLength={decks.length}
              next={loadNextPage}
              hasMore={currentPage < totalPage}
              loader={<p className="text-center mb-5">Đang tải...</p>}
              // The default overflow: auto clips the first card's raised edge.
              style={{ overflow: 'visible' }}
            >
              {decks.map((deck) =>
                deck.has_unlearned_card ? (
                  <Link href={`/cards?deck_id=${deck.id}`} key={deck.id}>
                    <DeckItem deck={deck} />
                  </Link>
                ) : (
                  <DeckItem key={deck.id} deck={deck} />
                )
              )}
            </InfiniteScroll>
          </div>
        </div>
      </div>
      <div className="flex-auto w-1/4 max-lg:hidden"></div>
    </div>
  );
};

export default Decks;
