import { create } from 'zustand';
import { CheckIn, Friend } from '../types';

interface CheckInState {
  friendCheckIns: CheckIn[];
  myCheckIns: CheckIn[];
  friends: Friend[];
  isLoadingFeed: boolean;
  isLoadingFriends: boolean;
  lastFeedRefresh: number | null;

  // Actions
  setFriendCheckIns: (checkIns: CheckIn[]) => void;
  setMyCheckIns: (checkIns: CheckIn[]) => void;
  addCheckIn: (checkIn: CheckIn) => void;
  setFriends: (friends: Friend[]) => void;
  updateFriendCheckIn: (userId: string, checkIn: CheckIn) => void;
  setLoadingFeed: (loading: boolean) => void;
  setLoadingFriends: (loading: boolean) => void;
  setLastFeedRefresh: (ts: number) => void;
}

export const useCheckInStore = create<CheckInState>((set) => ({
  friendCheckIns: [],
  myCheckIns: [],
  friends: [],
  isLoadingFeed: false,
  isLoadingFriends: false,
  lastFeedRefresh: null,

  setFriendCheckIns: (friendCheckIns) => set({ friendCheckIns }),

  setMyCheckIns: (myCheckIns) => set({ myCheckIns }),

  addCheckIn: (checkIn) =>
    set((state) => ({
      myCheckIns: [checkIn, ...state.myCheckIns],
    })),

  setFriends: (friends) => set({ friends }),

  updateFriendCheckIn: (userId, checkIn) =>
    set((state) => ({
      friendCheckIns: state.friendCheckIns.some((c) => c.userId === userId)
        ? state.friendCheckIns.map((c) => (c.userId === userId ? checkIn : c))
        : [checkIn, ...state.friendCheckIns],
      friends: state.friends.map((f) =>
        f.id === userId ? { ...f, latestCheckIn: checkIn } : f
      ),
    })),

  setLoadingFeed: (isLoadingFeed) => set({ isLoadingFeed }),

  setLoadingFriends: (isLoadingFriends) => set({ isLoadingFriends }),

  setLastFeedRefresh: (lastFeedRefresh) => set({ lastFeedRefresh }),
}));
