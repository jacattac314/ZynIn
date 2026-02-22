import { useCheckInStore } from '../../store/checkInStore';
import { CheckIn, Friend } from '../../types';

const mockCheckIn = (overrides: Partial<CheckIn> = {}): CheckIn => ({
  id: 'ci1',
  userId: 'user1',
  zenTypeId: 'happy',
  locationType: 'neighborhood',
  timestamp: new Date().toISOString(),
  privacy: 'friends_only',
  ...overrides,
});

const mockFriend = (overrides: Partial<Friend> = {}): Friend => ({
  id: 'user1',
  name: 'Alice',
  friendshipId: 'f1',
  ...overrides,
});

describe('useCheckInStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useCheckInStore.setState({
      friendCheckIns: [],
      myCheckIns: [],
      friends: [],
      isLoadingFeed: false,
      isLoadingFriends: false,
      lastFeedRefresh: null,
    });
  });

  describe('setFriendCheckIns', () => {
    it('replaces the friendCheckIns list', () => {
      const checkIn = mockCheckIn();
      useCheckInStore.getState().setFriendCheckIns([checkIn]);
      expect(useCheckInStore.getState().friendCheckIns).toHaveLength(1);
      expect(useCheckInStore.getState().friendCheckIns[0].id).toBe('ci1');
    });
  });

  describe('addCheckIn', () => {
    it('prepends a check-in to myCheckIns', () => {
      const old = mockCheckIn({ id: 'old' });
      const fresh = mockCheckIn({ id: 'fresh' });
      useCheckInStore.getState().setMyCheckIns([old]);
      useCheckInStore.getState().addCheckIn(fresh);
      const { myCheckIns } = useCheckInStore.getState();
      expect(myCheckIns[0].id).toBe('fresh');
      expect(myCheckIns[1].id).toBe('old');
    });
  });

  describe('updateFriendCheckIn', () => {
    it('updates an existing check-in for a userId', () => {
      const existing = mockCheckIn({ id: 'ci1', userId: 'user1' });
      useCheckInStore.getState().setFriendCheckIns([existing]);

      const updated = mockCheckIn({ id: 'ci2', userId: 'user1', message: 'Updated!' });
      useCheckInStore.getState().updateFriendCheckIn('user1', updated);

      const { friendCheckIns } = useCheckInStore.getState();
      expect(friendCheckIns).toHaveLength(1);
      expect(friendCheckIns[0].id).toBe('ci2');
      expect(friendCheckIns[0].message).toBe('Updated!');
    });

    it('prepends a check-in if no existing entry for userId', () => {
      const newCheckIn = mockCheckIn({ id: 'ci3', userId: 'user2' });
      useCheckInStore.getState().updateFriendCheckIn('user2', newCheckIn);
      expect(useCheckInStore.getState().friendCheckIns).toHaveLength(1);
    });

    it('updates the latestCheckIn on the matching friend', () => {
      const friend = mockFriend({ id: 'user1' });
      useCheckInStore.getState().setFriends([friend]);

      const checkIn = mockCheckIn({ userId: 'user1' });
      useCheckInStore.getState().updateFriendCheckIn('user1', checkIn);

      const { friends } = useCheckInStore.getState();
      expect(friends[0].latestCheckIn).toBeDefined();
      expect(friends[0].latestCheckIn?.id).toBe('ci1');
    });
  });
});
