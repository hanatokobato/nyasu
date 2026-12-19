'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { AiOutlineDelete, AiOutlinePicture } from 'react-icons/ai';
import { BsSearch } from 'react-icons/bs';
import { GiCardRandom } from 'react-icons/gi';
import DeckPhoto from '@/app/components/DeckPhoto';
import Pagination from '@/app/components/Pagination';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useAskAgain, useDeckPhoto } from '@/hooks/decks/useDeckPhoto';
import { useDecks } from '@/hooks/decks/useDecks';

interface ISearchInput {
  search: string;
}

const queuedMessage = (n: number) => `Đang tạo ảnh cho ${n} chủ đề.`;

const SettingsDecks = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register: searchRegister,
    handleSubmit: handleSearch,
  } = useForm<ISearchInput>();
  // The search the list shows. Changing page keeps it, whatever the box
  // holds now.
  const [search, setSearch] = useState('');
  const {
    decks,
    currentPage,
    totalPage,
    decksWithoutPhoto,
    loadDecks,
    deleteDeck,
  } = useDecks();
  const { loading: photosLoading, makePhotos } = useDeckPhoto();

  // The page and search on screen, loaded again.
  const reload = useCallback(
    () => loadDecks(currentPage, 10, search),
    [currentPage, loadDecks, search]
  );
  useAskAgain(
    decks.some((deck) => deck.photo_pending),
    reload
  );

  const makePhotosHandler = useCallback(async () => {
    if (photosLoading) return;
    const queued = await makePhotos();
    if (queued === undefined) return;
    if (queued > 0) toast(queuedMessage(queued), { type: 'info' });
    await reload();
  }, [photosLoading, makePhotos, reload]);

  const pageChangeHandler = useCallback(
    async (selectedItem: { selected: number }) => {
      loadDecks(selectedItem.selected + 1, 10, search);
    },
    [loadDecks, search]
  );

  const onSubmitSearch: SubmitHandler<ISearchInput> = async (data) => {
    setSearch(data.search);
    loadDecks(1, 10, data.search);
  };

  const initData = useCallback(async () => {
    const initDecks = await loadDecks();
  }, [loadDecks]);

  useEffect(() => {
    initData();
  }, [initData]);

  return (
    <>
      <div className="py-8">
        <div className="flex flex-row justify-between w-full mb-1 sm:mb-0">
          <h2 className="text-2xl leading-tight">Các chủ đề</h2>
          <div className="text-end">
            <form
              className="flex flex-col justify-center items-center gap-3 md:flex-row md:flex-wrap md:justify-end md:w-full"
              onSubmit={handleSearch(onSubmitSearch)}
            >
              <div className=" relative ">
                <input
                  {...searchRegister('search')}
                  type="text"
                  id='"form-subscribe-Filter'
                  className="flex-1 appearance-none rounded-field border-2 border-line w-full py-2 px-4 bg-white text-navy placeholder-muted shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                  placeholder="tên"
                />
              </div>
              <button
                type="submit"
                className="bg-tint-orange text-action-dark font-bold py-2 px-4 rounded inline-flex items-center"
              >
                <BsSearch />
                <span className="ml-2 whitespace-nowrap">Tìm kiếm</span>
              </button>
              <button
                className="text-action-dark hover:underline background-transparent font-bold uppercase px-8 py-3 outline-none focus:outline-none ease-linear transition-all duration-150"
                type="button"
                onClick={() => router.push(`/settings/decks/new`)}
              >
                <span className="whitespace-nowrap">Tạo chủ đề mới</span>
              </button>
              {decksWithoutPhoto > 0 && (
                <button
                  type="button"
                  aria-disabled={photosLoading}
                  className={`py-1.5 px-4 flex justify-center items-center border-2 border-correct bg-white hover:bg-tint-green focus:ring-navy focus:ring-offset-white text-correct transition ease-in duration-200 text-center text-base font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-full aria-disabled:opacity-50 aria-disabled:hover:bg-white ${
                    photosLoading ? 'cursor-wait' : ''
                  }`}
                  onClick={makePhotosHandler}
                >
                  <div className="flex items-center justify-center">
                    <AiOutlinePicture />
                    <span className="ml-2 whitespace-nowrap">
                      Tạo ảnh cho {decksWithoutPhoto} chủ đề
                    </span>
                  </div>
                </button>
              )}
            </form>
          </div>
        </div>
        <div className="px-4 py-4 -mx-4 overflow-x-auto sm:-mx-8 sm:px-8">
          <div className="inline-block min-w-full overflow-hidden rounded-card bg-white shadow-card">
            <table className="min-w-full leading-normal">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3 text-sm font-normal text-left text-navy uppercase bg-white border-b border-line"
                  >
                    Tên
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-sm font-normal text-left text-navy uppercase bg-white border-b border-line max-sm:hidden"
                  >
                    Mô tả
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-sm font-normal text-left text-navy uppercase bg-white border-b border-line max-sm:hidden"
                  >
                    Tạo lúc
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-sm font-normal text-left text-navy uppercase bg-white border-b border-line"
                  ></th>
                </tr>
              </thead>
              <tbody>
                {decks.map((deck) => (
                  <tr key={deck.id}>
                    <td className="px-5 py-5 text-sm bg-white border-b border-line">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <DeckPhoto
                            name={deck.name}
                            photoUrl={deck.photo_url}
                            pending={deck.photo_pending}
                            size={40}
                            className="rounded-full"
                          />
                        </div>
                        <div className="ml-3">
                          <p className="text-navy whitespace-no-wrap">
                            {deck.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-sm bg-white border-b border-line max-sm:hidden">
                      <p className="text-navy whitespace-no-wrap">
                        {deck.description}
                      </p>
                    </td>
                    <td className="px-5 py-5 text-sm bg-white border-b border-line max-sm:hidden">
                      {deck.created_at && (
                        <p className="text-navy whitespace-no-wrap">
                          {new Date(deck.created_at).toLocaleDateString(
                            'vi-VN'
                          )}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-5 text-sm bg-white border-b border-line">
                      <div className="flex items-center">
                        <Link href={`/settings/cards?deck_id=${deck.id}`}>
                          <span className="px-4 py-1 flex items-center text-base rounded-full text-action-dark bg-tint-orange max-sm:rounded-2xl">
                            <GiCardRandom className="mr-1" />
                            Các thẻ học
                          </span>
                        </Link>
                        <Link
                          href={`/settings/decks/${deck.id}`}
                          className="text-action-dark hover:underline ml-4"
                        >
                          Sửa
                        </Link>
                        <div className="ml-4">
                          <button
                            type="button"
                            className="text-incorrect bg-transparent border border-solid border-incorrect hover:bg-incorrect hover:text-white active:bg-incorrect font-bold uppercase text-xs px-4 py-2 rounded-full outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                            onClick={(e) => deleteDeck(deck.id)}
                          >
                            <AiOutlineDelete />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-col items-center px-5 py-5 bg-white xs:flex-row xs:justify-between">
              <Pagination
                pageCount={totalPage}
                forcePage={currentPage - 1}
                onPageChange={pageChangeHandler}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsDecks;
