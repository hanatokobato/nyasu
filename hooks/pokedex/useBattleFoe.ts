import { useEffect, useState } from 'react';
import { BattlePage } from '@/lib/battle';
import { loadBattleFoe } from '@/lib/pokedexApi';
import { Pokemon } from '@/types/api';

const useBattleFoe = (page: BattlePage) => {
  const [state, setState] = useState<{
    loading: boolean;
    foe: Pokemon | null;
  }>({ loading: true, foe: null });

  useEffect(() => {
    let active = true;
    loadBattleFoe(page).then((foe) => {
      if (active) setState({ loading: false, foe });
    });
    return () => {
      active = false;
    };
  }, [page]);

  return state;
};

export { useBattleFoe };
