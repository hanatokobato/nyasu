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

export { apiErrorMessage };
