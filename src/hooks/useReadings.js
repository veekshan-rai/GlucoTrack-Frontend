import { useCallback, useEffect, useState } from 'react';
import { readingService } from '../services/readingService.js';
import { extractApiError } from '../utils/errorUtils.js';

export function useReadings() {
  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReadings = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await readingService.getAll();
      setReadings(response?.data?.readings || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load glucose readings.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReadings();
  }, [fetchReadings]);

  const createReading = useCallback(async (payload) => {
    const response = await readingService.create(payload);
    await fetchReadings();
    return response;
  }, [fetchReadings]);

  const updateReading = useCallback(async (id, payload) => {
    const response = await readingService.update(id, payload);
    await fetchReadings();
    return response;
  }, [fetchReadings]);

  const deleteReading = useCallback(async (id) => {
    const response = await readingService.remove(id);
    await fetchReadings();
    return response;
  }, [fetchReadings]);

  return {
    readings,
    isLoading,
    error,
    fetchReadings,
    createReading,
    updateReading,
    deleteReading,
  };
}
