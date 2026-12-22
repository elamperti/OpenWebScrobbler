import { useEffect, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { debounce } from 'lodash-es';

import { settingsUpdate } from 'utils/clients/api/methods/settingsUpdate';

import type { Settings } from 'utils/types/settings';

export const SAVE_DEBOUNCE_PERIOD = 3000;

/**
 * Returns a setter for the `keepOriginalTimestamp` setting. Changes apply to the
 * cached settings right away and are saved once the user stops toggling.
 */
export function useKeepOriginalTimestamp() {
  const queryClient = useQueryClient();

  // The cache is already up to date, so a late response must not overwrite it.
  // The scope runs saves in order, so the last value is the one that persists.
  const { mutate } = useMutation({
    mutationFn: (keepOriginalTimestamp: boolean) => settingsUpdate({ keepOriginalTimestamp }),
    scope: { id: 'keepOriginalTimestamp' },
  });

  const save = useMemo(() => debounce(mutate, SAVE_DEBOUNCE_PERIOD), [mutate]);

  useEffect(() => {
    return () => {
      save.flush();
    };
  }, [save]);

  return (keepOriginalTimestamp: boolean) => {
    queryClient.setQueryData<Settings>(
      ['user', 'settings'],
      (current) => current && { ...current, keepOriginalTimestamp }
    );
    save(keepOriginalTimestamp);
  };
}
