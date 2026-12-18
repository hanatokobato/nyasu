import axios from 'axios';
import { redirect } from 'next/navigation';

// Runs a server page's API call. A 401 means the API wants a new sign-in, so
// sign out first: /auth/login sends anyone who still has a session back home.
// Other API failures become a plain Error, because Next logs what a server
// page throws, and an axios error carries the Authorization header.
export const serverApiCall = async <T>(call: () => Promise<T>): Promise<T> => {
  try {
    return await call();
  } catch (err) {
    if (!axios.isAxiosError(err)) throw err;
    if (err.response?.status === 401) redirect('/auth/logout');

    const method = (err.config?.method ?? 'get').toUpperCase();
    const path = new URL(err.config?.url ?? '', 'http://api').pathname;
    throw new Error(
      err.response
        ? `${method} ${path} failed with status ${err.response.status}`
        : `${method} ${path} failed: ${err.message}`
    );
  }
};
