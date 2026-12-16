'use client';

import { useDecks } from '@/hooks/decks/useDecks';
import { DeckDetail } from '@/types/api';
import Image from 'next/image';
import React, { useCallback, useState } from 'react';
import { useForm, Resolver } from 'react-hook-form';
import { toast, ToastContainer } from 'react-toastify';

interface IProps {
  deck?: DeckDetail;
}

type FormValues = {
  name: string;
  description: string;
  photo: File[];
};

const resolver: Resolver<FormValues> = async (values) => {
  return {
    values: values,
    errors: !values.name
      ? {
          name: {
            type: 'required',
            message: 'This is required.',
          },
        }
      : {},
  };
};

const DeckForm: React.FC<IProps> = ({ deck }) => {
  const [image, setImage] = useState<string>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver,
    defaultValues: {
      name: deck?.name,
      description: deck?.description,
    },
  });
  const { createDeck, updateDeck } = useDecks();

  const submitHandler = useCallback(
    (data: FormValues) => {
      const deckParams = {
        name: data.name,
        description: data.description,
        file: data.photo[0],
      };

      const res = deck?.id
        ? updateDeck(deck.id, deckParams)
        : createDeck(deckParams);
    },
    [deck?.id, updateDeck, createDeck]
  );

  const onImageChange = (event: any) => {
    if (event.target.files && event.target.files[0]) {
      setImage(URL.createObjectURL(event.target.files[0]));
    }
  };

  return (
    <section className="h-screen bg-page">
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <form
        className="container max-w-2xl mx-auto overflow-hidden rounded-card bg-white shadow-card md:w-3/4"
        onSubmit={handleSubmit(submitHandler)}
      >
        <div className="p-4 bg-page">
          <div className="max-w-sm mx-auto md:w-full md:mx-0">
            <div className="inline-flex items-center space-x-4">
              <h1 className="text-muted">Chủ đề</h1>
            </div>
          </div>
        </div>
        <div className="space-y-6 bg-white">
          <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
            <h2 className="max-w-sm mx-auto md:w-1/3">Tên</h2>
            <div className="max-w-sm mx-auto md:w-2/3">
              <div className=" relative ">
                <input
                  type="text"
                  className="flex-1 appearance-none rounded-field border-2 border-line w-full py-2 px-4 bg-white text-navy placeholder-muted shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                  placeholder="Tên chủ đề"
                  {...register('name')}
                />
              </div>
            </div>
          </div>
          <hr />
          <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
            <h2 className="max-w-sm mx-auto md:w-1/3">Mô tả</h2>
            <div className="max-w-sm mx-auto space-y-5 md:w-2/3">
              <div>
                <div className=" relative ">
                  <input
                    type="text"
                    className="flex-1 appearance-none rounded-field border-2 border-line w-full py-2 px-4 bg-white text-navy placeholder-muted shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                    placeholder="Mô tả"
                    {...register('description')}
                  />
                </div>
              </div>
            </div>
          </div>
          <hr />
          <div className="items-center w-full p-8 space-y-4 text-muted md:inline-flex md:space-y-0">
            <h2 className="max-w-sm mx-auto md:w-4/12">Ảnh</h2>
            <div className="flex flex-col">
              <input
                className="relative m-0 block min-w-0 flex-auto rounded-field border-2 border-solid border-line bg-clip-padding px-3 py-[0.32rem] text-base font-normal text-navy transition duration-300 ease-in-out file:-mx-3 file:-my-[0.32rem] file:overflow-hidden file:rounded-none file:border-0 file:border-solid file:border-inherit file:bg-page file:px-3 file:py-[0.32rem] file:text-navy file:transition file:duration-150 file:ease-in-out file:[border-inline-end-width:1px] file:[margin-inline-end:0.75rem] hover:file:bg-line focus:border-navy focus:text-navy focus:shadow-te-primary focus:outline-none dark:border-neutral-600 dark:text-neutral-200 dark:file:bg-neutral-700 dark:file:text-neutral-100 dark:focus:border-primary"
                type="file"
                id="formFile"
                {...register('photo')}
                onChange={onImageChange}
              />
              {(deck?.photo_url || image) && (
                <Image
                  src={(image ? image : deck?.photo_url) ?? ''}
                  width={80}
                  height={80}
                  alt="deck"
                  className="mt-4 object-cover rounded-full h-20 w-20"
                />
              )}
            </div>
          </div>
          <hr />
          <div className="w-full px-4 pb-4 ml-auto text-muted md:w-1/3">
            <button
              type="submit"
              className="py-2 px-4 rounded-button bg-action-dark font-bold text-white hover:shadow-action focus:ring-navy focus:ring-offset-white w-full transition ease-in duration-200 text-center text-base shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              Lưu
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};

export default DeckForm;
