import { useEffect, useCallback } from 'react';
import { useCheckInStore } from '../store/checkInStore';
import { useAuth } from './useAuth';
import {
  fetchFriendCheckIns,
  fetchMyCheckIns,
  subscribeToFriendCheckIns,
} from '../services/checkIns';

export function useCheckIns() {
  const { user } = useAuth();
  const {
    friendCheckIns,
    myCheckIns,
    friends,
    isLoadingFeed,
    setFriendCheckIns,
    setMyCheckIns,
    updateFriendCheckIn,
    setLoadingFeed,
    setLastFeedRefresh,
  } = useCheckInStore();

  const loadFeed = useCallback(async () => {
    if (!user || friends.length === 0) return;
    setLoadingFeed(true);
    try {
      const [friendFeed, myFeed] = await Promise.all([
        fetchFriendCheckIns(friends.map((f) => f.id)),
        fetchMyCheckIns(user.id),
      ]);
      setFriendCheckIns(friendFeed);
      setMyCheckIns(myFeed);
      setLastFeedRefresh(Date.now());
    } catch (err) {
      console.error('useCheckIns loadFeed error:', err);
    } finally {
      setLoadingFeed(false);
    }
  }, [user, friends, setFriendCheckIns, setMyCheckIns, setLoadingFeed, setLastFeedRefresh]);

  // Initial load + real-time subscription
  useEffect(() => {
    if (!user || friends.length === 0) return;

    loadFeed();

    const unsubscribe = subscribeToFriendCheckIns(friends, (checkIn) => {
      updateFriendCheckIn(checkIn.userId, checkIn);
    });

    return unsubscribe;
  }, [user, friends, loadFeed, updateFriendCheckIn]);

  return { friendCheckIns, myCheckIns, isLoadingFeed, refresh: loadFeed };
}
