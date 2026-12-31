import axios from 'axios';

// The API answers errors as { success: false, errors: [{ message }] }.
const apiErrorMessage = (err: unknown) => {
  const errors = axios.isAxiosError(err)
    ? err.response?.data?.errors
    : undefined;
  return Array.isArray(errors) && errors.length > 0
    ? errors.map((e: { message: string }) => e.message).join('\n')
    : 'Có lỗi xảy ra. Vui lòng thử lại.';
};

// The API writes the free-quota message (429) for the learner; every other
// failure of an AI button gets the button's own `fallback`.
const aiErrorMessage = (err: unknown, fallback: string): string =>
  (axios.isAxiosError(err) &&
    err.response?.status === 429 &&
    err.response.data?.errors?.[0]?.message) ||
  fallback;

export { aiErrorMessage, apiErrorMessage };
