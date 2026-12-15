import { useCallback } from 'react';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const useReminders = () => {
  const fetchReminders = useCallback(async (): Promise<boolean> => {
    const response = await apiClient.getApiV1Reminders();
    return response.data.data.enabled;
  }, []);

  const saveReminders = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      const response = await apiClient.putApiV1Reminders({ enabled });
      return response.data.data.enabled;
    },
    []
  );

  const unsubscribe = useCallback(async (user: string, token: string) => {
    await apiClient.postApiV1RemindersUnsubscribe({ user, token });
  }, []);

  return { fetchReminders, saveReminders, unsubscribe };
};

export { useReminders };
