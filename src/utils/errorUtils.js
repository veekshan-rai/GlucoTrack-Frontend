export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (!data) {
    if (error?.code === 'ERR_NETWORK') {
      return 'Unable to connect to the server. Please ensure the backend API is running.';
    }
    return error?.message || fallback;
  }

  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.message).join(' ');
  }

  return data.message || fallback;
}

export function extractFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return {};
  return errors.reduce((acc, item) => {
    if (item.field && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
}
