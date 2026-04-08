import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set) => ({
      event: null,
      joined: false,
      user: null,
      classrooms: [],
      
      setEvent: (event) => set({ event }),
      setJoined: (joined) => set({ joined }),
      setUser: (user) => set({ user }),
      setClassrooms: (classrooms) => set({ classrooms }),
      
      logout: () => set({ event: null, joined: false, user: null }),
      
      updateClassroomStatus: (classId, status) => set((state) => {
        if (!state.event) return state;
        const updatedClassrooms = state.event.classrooms.map((c) =>
          c.classId === classId ? { ...c, status } : c
        );
        return {
          event: { ...state.event, classrooms: updatedClassrooms }
        };
      }),
    }),
    {
      name: 'classroom-tracker-storage',
    }
  )
);

export default useStore;
