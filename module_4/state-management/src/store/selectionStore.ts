import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SelectionState {
  selectedIds: string[];
  toggleCourse: (id: string) => void;
  clearSelection: () => void;
}

export const useSelectionStore = create<SelectionState>()(
  persist(
    (set) => ({
      selectedIds: [],
      toggleCourse: (id) =>
        set((state) => ({
          selectedIds: state.selectedIds.includes(id)
            ? state.selectedIds.filter((selectedId) => selectedId !== id)
            : [...state.selectedIds, id],
        })),
      clearSelection: () => set({ selectedIds: [] }),
    }),
    {
      name: 'module4-course-selection',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ selectedIds: state.selectedIds }),
      merge: (persisted, current) => {
        const value = persisted as { selectedIds?: unknown } | undefined;
        return {
          ...current,
          selectedIds: Array.isArray(value?.selectedIds)
            ? value.selectedIds.filter(
                (id): id is string => typeof id === 'string',
              )
            : [],
        };
      },
    },
  ),
);
