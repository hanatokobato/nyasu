'use client';

import DropDownMenu from '@/app/components/DropDownMenu';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import SoundButton from '@/app/components/buttons/SoundButton';
import { useCards } from '@/hooks/cards/useCards';
import { useDeckAudio } from '@/hooks/decks/useDeckAudio';
import { useDecks } from '@/hooks/decks/useDecks';
import { Card as ICard } from '@/types/api';
import { sanitizePlugins } from '@/lib/markdown';
import MDEditor from '@uiw/react-md-editor';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  AiFillFileAdd,
  AiFillDelete,
  AiOutlineBulb,
  AiOutlineSound,
} from 'react-icons/ai';
import { TfiMoreAlt } from 'react-icons/tfi';
import InfiniteScroll from 'react-infinite-scroll-component';
import PokeBallSpinner from '@/app/components/PokeBallSpinner';
import { toast } from 'react-toastify';

const queuedMessage = (n: number) =>
  `Đang tạo âm thanh cho ${n} thẻ, bạn tải lại trang sau ít phút nhé.`;

const Cards = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deckId = searchParams.get('deck_id') || undefined;
  const [isLoading, setIsLoading] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement>();
  const { cards, currentPage, totalPage, loadCards, deleteCard } = useCards();
  const { deck, loadDeck } = useDecks();
  const { loading: audioLoading, makeAudio } = useDeckAudio();
  // Once a press has queued the cards, the deck's count is stale until a
  // reload, so the button stays hidden.
  const [audioQueued, setAudioQueued] = useState(false);
  const cardsWithoutAudio = audioQueued ? 0 : (deck?.cards_without_audio ?? 0);

  const loadMoreCards = useCallback(async () => {
    await loadCards({ page: currentPage + 1, deckId });
  }, [currentPage, deckId, loadCards]);

  // No scroll event fires while the cards fit on screen, so load more here.
  useEffect(() => {
    if (
      currentPage < totalPage &&
      document.documentElement.scrollHeight <= window.innerHeight
    ) {
      loadMoreCards();
    }
  }, [currentPage, totalPage, loadMoreCards]);

  const deleteCardHandler = useCallback(
    async (id: string) => {
      try {
        if (confirm('Want to delete?') === true) {
          await deleteCard(id);
          toast('Deck deleted!', { type: 'success' });
        }
      } catch (e: any) {
        toast(e.message, { type: 'error' });
      }
    },
    [deleteCard]
  );

  const makeAudioHandler = useCallback(async () => {
    if (audioLoading || !deckId) return;
    const queued = await makeAudio(deckId);
    if (queued === undefined) return;
    setAudioQueued(true);
    if (queued > 0) toast(queuedMessage(queued), { type: 'info' });
  }, [audioLoading, deckId, makeAudio]);

  const initData = useCallback(async () => {
    await Promise.all([loadDeck(deckId!), loadCards({ deckId })]);
  }, [deckId, loadDeck, loadCards]);

  const playAudio = useCallback((card: ICard) => {
    setAudio(new Audio(card?.audioUrl));
  }, []);

  useEffect(() => {
    setIsLoading(true);
    initData();
    setIsLoading(false);
  }, [initData]);

  useEffect(() => {
    if (audio) {
      audio.play();
    }
  }, [audio]);

  return (
    <>
      <div className="mb-8">
        <div className="flex flex-wrap justify-between gap-2 p-4 m-auto rounded-card bg-white shadow-card w-full max-w-3xl">
          <div>
            <Link href={`/settings/decks/${deckId}`}>
              <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full bg-tint-orange text-action-dark">
                {deck?.name}
              </span>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {cardsWithoutAudio > 0 && (
              <button
                type="button"
                aria-disabled={audioLoading}
                className={`py-1.5 px-4 flex justify-center items-center border-2 border-correct bg-white hover:bg-tint-green focus:ring-navy focus:ring-offset-white text-correct transition ease-in duration-200 text-center text-base font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-full aria-disabled:opacity-50 aria-disabled:hover:bg-white ${
                  audioLoading ? 'cursor-wait' : ''
                }`}
                onClick={makeAudioHandler}
              >
                <div className="flex items-center justify-center">
                  <AiOutlineSound />
                  <span className="ml-2">
                    Tạo âm thanh cho {cardsWithoutAudio} thẻ
                  </span>
                </div>
              </button>
            )}

            <button
              type="button"
              className="py-1.5 px-4 flex justify-center items-center border-2 border-correct bg-white hover:bg-tint-green focus:ring-navy focus:ring-offset-white text-correct transition ease-in duration-200 text-center text-base font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-full"
              onClick={() =>
                router.push(`/settings/cards/suggest?deck_id=${deckId}`)
              }
            >
              <div className="flex items-center justify-center">
                <AiOutlineBulb />
                <span className="ml-2">Gợi ý từ bằng AI</span>
              </div>
            </button>

            <button
              type="button"
              className="py-2 px-4 flex justify-center items-center rounded-button bg-action-dark font-bold text-white hover:shadow-action focus:ring-navy focus:ring-offset-white transition ease-in duration-200 text-center text-base shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2"
              onClick={() =>
                router.push(`/settings/cards/new?deck_id=${deckId}`)
              }
            >
              <div className="flex items-center justify-center">
                <AiFillFileAdd />
                <span className="ml-2">Thêm thẻ</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="container flex flex-col items-center justify-center w-full mx-auto">
        <InfiniteScroll
          next={loadMoreCards}
          hasMore={currentPage < totalPage}
          dataLength={cards.length}
          // The cards come as one <ul>, which the library doesn't count as
          // children, so without this it shows the loader all the time.
          hasChildren={cards.length > 0}
          loader={<PokeBallSpinner size={32} />}
        >
          <ul className="flex flex-wrap">
            {cards.map((card) => (
              <li
                key={card.id}
                className="flex flex-col ml-4 mb-4 border-line w-60 max-sm:ml-0 max-sm:w-full"
              >
                {card.audioUrl && (
                  <div className="flex items-center gap-3">
                    <SoundButton onClick={() => playAudio(card)} />
                    <MerriamWebsterLogo audioSource={card.audioSource} />
                  </div>
                )}
                <div className="flex justify-end">
                  <DropDownMenu
                    items={[
                      {
                        label: 'Xóa',
                        icon: <AiFillDelete color="#CC0000" />,
                        clickHandler: () => deleteCardHandler(card.id),
                      },
                    ]}
                    icon={<TfiMoreAlt />}
                  />
                </div>
                <div className="select-none cursor-pointer rounded-card bg-white shadow-card flex flex-1 items-center p-4">
                  <Link
                    href={`/settings/cards/${card.id}`}
                    className="w-full h-full"
                  >
                    <MDEditor.Markdown
                      source={card.content.front}
                      rehypePlugins={sanitizePlugins}
                    />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </InfiniteScroll>
      </div>
    </>
  );
};

export default Cards;
