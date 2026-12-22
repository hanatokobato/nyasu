import { useEffect, useState } from 'react';
import { Battle, BattlePage } from '@/lib/battle';
import { loadBattleFoe } from '@/lib/pokedexApi';

const useBattleFoe = (page: BattlePage) => {
  const [state, setState] = useState<{ loading: boolean } & Battle>({
    loading: true,
    foe: null,
    partner: null,
  });

  useEffect(() => {
    let active = true;
    loadBattleFoe(page).then((battle) => {
      if (active) setState({ loading: false, ...battle });
    });
    return () => {
      active = false;
    };
  }, [page]);

  return state;
};

export { useBattleFoe };
