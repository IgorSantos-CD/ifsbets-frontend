import { useEffect }         from 'react';
import { getSignalsAll }     from '../api/signals';
import { useSignalsStore }   from '../store/signals';
import { useAuthStore }      from '../store/auth';

export function useSignalsFetch() {
  const token      = useAuthStore(s => s.token);
  const setSignals = useSignalsStore(s => s.setSignals);

  useEffect(() => {
    if (!token) return;
    getSignalsAll()
      .then(setSignals)
      .catch(console.error);
  }, [token]);
}