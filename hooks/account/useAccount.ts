import { CurrentUser } from '@/types/api';
import { useCallback } from 'react';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const useAccount = () => {
  const confirmEmail = useCallback(async (user: string, token: string) => {
    await apiClient.postApiV1AuthConfirm({ user, token });
  }, []);

  const fetchUser = useCallback(async (): Promise<CurrentUser> => {
    const response = await apiClient.getApiV1AuthUser();
    return response.data.data.user;
  }, []);

  const resendConfirmation = useCallback(async () => {
    await apiClient.postApiV1AuthConfirmation();
  }, []);

  return { confirmEmail, fetchUser, resendConfirmation };
};

export { useAccount };
