import { useEffect, useState, useCallback } from 'react';
import { useCheckInStore } from '../store/checkInStore';
import { useAuth } from './useAuth';
import {
  fetchFriends,
  fetchPendingRequests,
  subscribePendingRequests,
} from '../services/friends';
import { FriendRequest } from '../types';

export function useFriends() {
  const { user } = useAuth();
  const { friends, isLoadingFriends, setFriends, setLoadingFriends } = useCheckInStore();
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadFriends = useCallback(async () => {
    if (!user) return;
    setLoadingFriends(true);
    setError(null);
    try {
      const [friendList, pending] = await Promise.all([
        fetchFriends(user.id),
        fetchPendingRequests(user.id),
      ]);
      setFriends(friendList);
      setPendingRequests(pending);
    } catch (err) {
      setError('Failed to load friends.');
      console.error('useFriends error:', err);
    } finally {
      setLoadingFriends(false);
    }
  }, [user, setFriends, setLoadingFriends]);

  useEffect(() => {
    if (!user) return;
    loadFriends();

    const unsubscribe = subscribePendingRequests(user.id, (requests) => {
      setPendingRequests(requests);
    });

    return unsubscribe;
  }, [user, loadFriends]);

  return { friends, pendingRequests, isLoadingFriends, error, refresh: loadFriends };
}
