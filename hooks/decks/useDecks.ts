import {
  GetApiV1Decks200Response,
  DeckListItem,
  DeckDetail,
} from '../../types/api';
import { AxiosResponse } from 'axios';
import { useState, useCallback, useRef } from 'react';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

interface IDeckParams {
  name: string;
  description: string;
  file: File;
}

const useDecks = () => {
  const [decks, setDecks] = useState<DeckListItem[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPage, setTotalPage] = useState<number>(1);
  const [decksWithoutPhoto, setDecksWithoutPhoto] = useState<number>(0);
  const [deck, setDeck] = useState<DeckDetail>();

  // The list asked for last, and the number of the answer on screen. An answer
  // shows only if it is for that list and newer than the one on screen: an
  // answer for a page or search the list has left, such as an ask again that
  // left while a page change loaded, never comes back.
  const asked = useRef({ n: 0, page: 1, perPage: 10, search: '' });
  const shown = useRef(0);

  const loadDecks = useCallback(
    async (page: number = 1, perPage: number = 10, search: string = '') => {
      const n = asked.current.n + 1;
      asked.current = { n, page, perPage, search };
      const response: AxiosResponse<GetApiV1Decks200Response> =
        await apiClient.getApiV1Decks(page, perPage, search);
      const last = asked.current;
      if (
        n < shown.current ||
        page !== last.page ||
        perPage !== last.perPage ||
        search !== last.search
      )
        return;
      shown.current = n;
      setDecks(response.data.data.decks);
      setCurrentPage(response.data.data.page);
      setTotalPage(response.data.data.total_page);
      setDecksWithoutPhoto(response.data.data.decks_without_photo ?? 0);
    },
    []
  );

  // The list asked for last, loaded again, as Các chủ đề does while a deck
  // waits for its picture.
  const reloadDecks = useCallback(() => {
    const { page, perPage, search } = asked.current;
    return loadDecks(page, perPage, search);
  }, [loadDecks]);

  const loadMoreDecks = useCallback(
    async (page: number, perPage: number = 10) => {
      const response: AxiosResponse<GetApiV1Decks200Response> =
        await apiClient.getApiV1Decks(page, perPage);
      setDecks((currentDecks) => currentDecks.concat(response.data.data.decks));
      setCurrentPage(response.data.data.page);
      setTotalPage(response.data.data.total_page);
      setDecksWithoutPhoto(response.data.data.decks_without_photo ?? 0);
    },
    []
  );

  const loadDeck = useCallback(async (deckId: string) => {
    const response = await apiClient.getApiV1DecksId(deckId);
    setDeck(response.data.data?.deck);
  }, []);

  // Both saves resolve to the saved deck.
  const createDeck = useCallback(
    async ({ name, description, file }: IDeckParams): Promise<DeckDetail> => {
      const response = await apiClient.postApiV1Decks(name, description, file);
      setDeck(response.data.data.deck);
      return response.data.data.deck;
    },
    []
  );

  const updateDeck = useCallback(
    async (
      deckId: string,
      { name, description, file }: IDeckParams
    ): Promise<DeckDetail> => {
      const response = await apiClient.putApiV1DecksId(
        deckId,
        name,
        description,
        file
      );
      setDeck(response.data.data.deck);
      return response.data.data.deck;
    },
    []
  );

  const deleteDeck = useCallback(async (deckId: string) => {
    apiClient.deleteApiV1DecksId(deckId);
  }, []);

  return {
    decks,
    currentPage,
    totalPage,
    decksWithoutPhoto,
    deck,
    setDeck,
    loadDecks,
    reloadDecks,
    loadMoreDecks,
    loadDeck,
    createDeck,
    updateDeck,
    deleteDeck,
  };
};

export { useDecks };
