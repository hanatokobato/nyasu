import { Card } from '@/types/api';
import { useEffect, useState } from 'react';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

// The words to write sentences with; undefined until they arrive.
const usePractice = () => {
  const [cards, setCards] = useState<Card[]>();
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getApiV1LearningsPractice()
      .then((response) => {
        if (active) setCards(response.data.data?.cards ?? []);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return { cards, failed };
};

export { usePractice };
