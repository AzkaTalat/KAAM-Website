import {
  createContext,
  useCallback,
  useContext
} from 'react';

import useLocalStorage from '../hooks/useLocalStorage';

const SavedJobsContext = createContext(null);

export function SavedJobsProvider({ children }) {
  const [savedJobs, setSavedJobs] = useLocalStorage(
    'kaamSavedJobs',
    []
  );

  const saveJob = useCallback((job) => {
    setSavedJobs(previousJobs => {
      const alreadySaved = previousJobs.some(
        item => String(item._id || item.id) === String(job._id || job.id)
      );

      if (alreadySaved) return previousJobs;

      return [...previousJobs, job];
    });
  }, [setSavedJobs]);

  const removeJob = useCallback((jobId) => {
    setSavedJobs(previousJobs =>
      previousJobs.filter(
        job => String(job._id || job.id) !== String(jobId)
      )
    );
  }, [setSavedJobs]);

  const isSaved = useCallback((jobId) => {
    return savedJobs.some(
      job => String(job._id || job.id) === String(jobId)
    );
  }, [savedJobs]);

  return (
    <SavedJobsContext.Provider
      value={{ savedJobs, saveJob, removeJob, isSaved }}
    >
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs() {
  const context = useContext(SavedJobsContext);

  if (!context) {
    throw new Error(
      'useSavedJobs must be used inside SavedJobsProvider'
    );
  }

  return context;
}
