'use client';

import DeckPhoto from '@/app/components/DeckPhoto';
import { useAskAgain, useDeckPhoto } from '@/hooks/decks/useDeckPhoto';
import { useDecks } from '@/hooks/decks/useDecks';
import { apiErrorMessage } from '@/lib/apiError';
import { DeckDetail } from '@/types/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useState } from 'react';
import { useForm, Resolver } from 'react-hook-form';
import { AiOutlinePicture } from 'react-icons/ai';
import { toast } from 'react-toastify';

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
            message: 'Hãy nhập tên chủ đề.',
          },
        }
      : {},
  };
};

const DeckForm: React.FC<IProps> = ({ deck: serverDeck }) => {
  const router = useRouter();
  const [image, setImage] = useState<string>();
  const [saving, setSaving] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver,
    defaultValues: {
      name: serverDeck?.name,
      description: serverDeck?.description,
    },
  });
  const {
    deck: hookDeck,
    setDeck,
    loadDeck,
    createDeck,
    updateDeck,
  } = useDecks();
  const { loading: photoLoading, makePhoto } = useDeckPhoto();
  // The hook's deck once it has one (after a save, a press or a reload), and
  // otherwise the server page's.
  const deck = hookDeck ?? serverDeck;
  const deckId = deck?.id;

  const reload = useCallback(async () => {
    if (deckId) await loadDeck(deckId);
  }, [deckId, loadDeck]);
  useAskAgain(Boolean(deck?.photo_pending), reload);

  const submitHandler = useCallback(
    async (data: FormValues) => {
      // A second press would send the same new deck again, and the API would
      // refuse it for its name.
      if (saving) return;
      const deckParams = {
        name: data.name,
        description: data.description,
        file: data.photo[0],
      };

      setSaving(true);
      try {
        if (deckId) {
          await updateDeck(deckId, deckParams);
          return;
        }
        // A new deck opens its own form, where its picture shows up.
        const created = await createDeck(deckParams);
        router.replace(`/settings/decks/${created.id}`);
      } catch (e) {
        toast(apiErrorMessage(e), { type: 'error' });
      } finally {
        setSaving(false);
      }
    },
    [saving, deckId, updateDeck, createDeck, router]
  );

  const makePhotoHandler = useCallback(async () => {
    if (photoLoading || !deckId) return;
    const made = await makePhoto(deckId);
    if (made) setDeck(made);
  }, [photoLoading, deckId, makePhoto, setDeck]);

  // Only a saved deck has the button, and not for an uploaded photo or while
  // a file is chosen.
  const photoLabel =
    !deckId || image || deck?.photo_source === 'upload'
      ? undefined
      : deck?.photo_source === 'ai'
      ? 'Tạo ảnh khác'
      : 'Tạo ảnh';

  const onImageChange = (event: any) => {
    if (event.target.files && event.target.files[0]) {
      setImage(URL.createObjectURL(event.target.files[0]));
    }
  };

  return (
    <section className="h-screen bg-page">
      <form
        className="container max-w-2xl mx-auto overflow-hidden rounded-card bg-white shadow-card md:w-3/4"
        onSubmit={handleSubmit(submitHandler)}
      >
        <div className="p-4 bg-page">
          <div className="max-w-sm mx-auto md:w-full md:mx-0">
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-muted">Chủ đề</h1>
              {deckId && (
                <Link href={`/settings/cards?deck_id=${deckId}`}>
                  <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full text-action-dark bg-tint-orange">
                    Các thẻ học
                  </span>
                </Link>
              )}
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
                  className={`flex-1 appearance-none rounded-field border-2 w-full py-2 px-4 bg-white text-navy placeholder-muted shadow-sm text-base focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-incorrect focus:ring-incorrect/30'
                      : 'border-line focus:ring-navy focus:border-navy'
                  }`}
                  placeholder="Tên chủ đề"
                  aria-invalid={Boolean(errors.name)}
                  {...register('name')}
                />
              </div>
              {errors.name && (
                <p role="alert" className="mt-3 text-xs text-incorrect">
                  {errors.name.message}
                </p>
              )}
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
                className="relative m-0 block min-w-0 flex-auto rounded-field border-2 border-solid border-line bg-clip-padding px-3 py-[0.32rem] text-base font-normal text-navy transition duration-300 ease-in-out file:-mx-3 file:-my-[0.32rem] file:overflow-hidden file:rounded-none file:border-0 file:border-solid file:border-inherit file:bg-page file:px-3 file:py-[0.32rem] file:text-navy file:transition file:duration-150 file:ease-in-out file:[border-inline-end-width:1px] file:[margin-inline-end:0.75rem] hover:file:bg-line focus:border-navy focus:text-navy focus:shadow-te-primary focus:outline-none"
                type="file"
                id="formFile"
                {...register('photo', { onChange: onImageChange })}
              />
              <DeckPhoto
                name={deck?.name ?? ''}
                photoUrl={image ?? deck?.photo_url}
                pending={!image && deck?.photo_pending}
                size={80}
                className="mt-4 rounded-full"
              />
              {photoLabel && (
                <button
                  type="button"
                  aria-disabled={photoLoading}
                  className={`mt-4 self-start py-1.5 px-4 flex justify-center items-center border-2 border-correct bg-white hover:bg-tint-green focus:ring-navy focus:ring-offset-white text-correct transition ease-in duration-200 text-center text-base font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-full aria-disabled:opacity-50 aria-disabled:hover:bg-white ${
                    photoLoading ? 'cursor-wait' : ''
                  }`}
                  onClick={makePhotoHandler}
                >
                  <div className="flex items-center justify-center">
                    <AiOutlinePicture />
                    <span className="ml-2 whitespace-nowrap">{photoLabel}</span>
                  </div>
                </button>
              )}
            </div>
          </div>
          <hr />
          <div className="w-full px-4 pb-4 ml-auto text-muted md:w-1/3">
            <button
              type="submit"
              aria-disabled={saving}
              className={`py-2 px-4 rounded-button bg-action-dark font-bold text-white hover:shadow-action focus:ring-navy focus:ring-offset-white w-full transition ease-in duration-200 text-center text-base shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 aria-disabled:opacity-50 aria-disabled:hover:shadow-md ${
                saving ? 'cursor-wait' : ''
              }`}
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
