'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import { AiOutlineDelete } from 'react-icons/ai';
import { BsSearch } from 'react-icons/bs';
import { GiCardRandom } from 'react-icons/gi';
import Pagination from '@/app/components/Pagination';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useDecks } from '@/hooks/decks/useDecks';

interface ISearchInput {
  search: string;
}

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
  const { decks, currentPage, totalPage, loadDecks, deleteDeck } = useDecks();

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
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <div className="py-8">
        <div className="flex flex-row justify-between w-full mb-1 sm:mb-0">
          <h2 className="text-2xl leading-tight">Các chủ đề</h2>
          <div className="text-end">
            <form
              className="flex flex-col justify-center items-center space-y-3 md:flex-row md:w-full md:space-x-3 md:space-y-0"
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
                className="text-action-dark hover:underline background-transparent font-bold uppercase px-8 py-3 outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                type="button"
                onClick={() => router.push(`/settings/decks/new`)}
              >
                <span className="whitespace-nowrap">Tạo chủ đề mới</span>
              </button>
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
                          <a href="#" className="relative block">
                            <Image
                              width={40}
                              height={40}
                              alt="profil"
                              src={deck.photo_url ?? ''}
                              className="mx-auto object-cover rounded-full h-10 w-10 "
                            />
                          </a>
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
