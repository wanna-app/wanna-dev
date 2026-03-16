import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { colors, getCategoryStyle } from '../theme/colors';

function formatRelative(dateStr) {
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffHrs = Math.floor(diffMs / 3600000);
  if (diffHrs < 1) return 'Just now';
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

function Avatar({ photos, name, size = 52 }) {
  if (photos?.[0]) {
    return (
      <Image
        source={{ uri: photos[0] }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primaryPale,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.4, fontWeight: '700', color: colors.primary }}>
        {name?.charAt(0)?.toUpperCase() || '?'}
      </Text>
    </View>
  );
}

// Card for someone who liked your activity — pending your decision
function IncomingCard({ like, onAccept, onDecline, onViewProfile }) {
  const { liker, activity } = like;
  const cat = getCategoryStyle(activity?.category);

  return (
    <View style={styles.incomingCard}>
      <TouchableOpacity
        onPress={() => onViewProfile(liker._id)}
        style={styles.incomingLeft}
        activeOpacity={0.8}
      >
        <View>
          <Avatar photos={liker.photos} name={liker.name} size={56} />
          <View style={[styles.categoryDot, { backgroundColor: cat.bg }]}>
            <Text style={{ fontSize: 11 }}>{cat.emoji}</Text>
          </View>
        </View>
        <View style={styles.incomingInfo}>
          <Text style={styles.incomingName}>
            {liker.name}, {liker.age}
          </Text>
          <Text style={styles.incomingActivity} numberOfLines={1}>
            Wants to: {activity?.title}
          </Text>
          <Text style={styles.incomingTime}>{formatRelative(like.createdAt)}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.incomingActions}>
        <TouchableOpacity
          style={[styles.miniBtn, styles.miniBtnDecline]}
          onPress={() => onDecline(like)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={18} color={colors.danger} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.miniBtn, styles.miniBtnAccept]}
          onPress={() => onAccept(like)}
          activeOpacity={0.7}
        >
          <Ionicons name="checkmark" size={18} color={colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Card for a confirmed match — can open chat
function MatchCard({ match, currentUserId, onPress }) {
  const other = match.users?.find((u) => u._id !== currentUserId) || match.users?.[0];
  const activity = match.activity;
  const cat = getCategoryStyle(activity?.category);

  return (
    <TouchableOpacity style={styles.matchCard} onPress={() => onPress(match)} activeOpacity={0.8}>
      <View style={styles.matchAvatarWrap}>
        <Avatar photos={other?.photos} name={other?.name} size={54} />
        <View style={[styles.matchDot, { backgroundColor: cat.bg }]}>
          <Text style={{ fontSize: 10 }}>{cat.emoji}</Text>
        </View>
      </View>
      <View style={styles.matchInfo}>
        <Text style={styles.matchName}>{other?.name}</Text>
        <Text style={styles.matchActivity} numberOfLines={1}>
          {cat.emoji} {activity?.title}
        </Text>
        <Text style={styles.matchTime}>{formatRelative(match.createdAt)}</Text>
      </View>
      <View style={styles.matchChevron}>
        <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

const PLACEHOLDER_MATCHES = [
  { _id: 'p1', users: [{ _id: 'u1', name: 'Jamie', age: 27, photos: [] }, { _id: 'me', name: 'You' }], activity: { _id: 'a1', title: 'Try that new ramen spot', category: 'Food & Dining' }, createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
  { _id: 'p2', users: [{ _id: 'u2', name: 'Morgan', age: 30, photos: [] }, { _id: 'me', name: 'You' }], activity: { _id: 'a2', title: 'Rooftop jazz night', category: 'Music & Concerts' }, createdAt: new Date(Date.now() - 3600000 * 18).toISOString() },
  { _id: 'p3', users: [{ _id: 'u3', name: 'Riley', age: 25, photos: [] }, { _id: 'me', name: 'You' }], activity: { _id: 'a3', title: 'Weekend hike at Palisades', category: 'Outdoors & Adventure' }, createdAt: new Date(Date.now() - 86400000).toISOString() },
];

export default function MatchesScreen({ navigation }) {
  const [incoming, setIncoming] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [])
  );

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [meRes, likesRes, matchesRes] = await Promise.all([
        api.get('/users/me'),
        api.get('/activities/my-likes'),
        api.get('/matches'),
      ]);
      setCurrentUserId(meRes.data._id);
      setIncoming(likesRes.data);
      setMatches(matchesRes.data);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (like) => {
    try {
      await api.post(`/activities/${like.activity._id}/likes/${like._id}/accept`);
      setIncoming((prev) => prev.filter((l) => l._id !== like._id));
      await fetchAll(); // refresh matches list
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDecline = async (like) => {
    try {
      await api.post(`/activities/${like.activity._id}/likes/${like._id}/decline`);
      setIncoming((prev) => prev.filter((l) => l._id !== like._id));
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleMatchPress = (match) => {
    navigation.navigate('Chat', { matchId: match._id, match });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={fetchAll}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={[]}
        ListHeaderComponent={
          <>
            {/* Incoming section */}
            {incoming.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Interested in your activities</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{incoming.length}</Text>
                  </View>
                </View>
                <Text style={styles.sectionSubtitle}>
                  These people want to join one of your plans. Accept to match!
                </Text>
                {incoming.map((like) => (
                  <IncomingCard
                    key={like._id}
                    like={like}
                    onAccept={handleAccept}
                    onDecline={handleDecline}
                    onViewProfile={(id) => navigation.navigate('UserProfile', { userId: id })}
                  />
                ))}
              </View>
            )}

            {/* Matches section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Your matches
                {matches.length > 0 ? ` (${matches.length})` : ''}
              </Text>
              <Text style={styles.sectionSubtitle}>
                {matches.length === 0
                  ? 'No matches yet — keep swiping on activities!'
                  : 'Tap to say hi.'}
              </Text>
              {matches.length > 0
                ? matches.map((match) => (
                    <MatchCard
                      key={match._id}
                      match={match}
                      currentUserId={currentUserId}
                      onPress={handleMatchPress}
                    />
                  ))
                : PLACEHOLDER_MATCHES.map((match) => (
                    <View key={match._id} style={{ opacity: 0.45 }}>
                      <MatchCard
                        match={{ ...match, users: [match.users[0], { _id: currentUserId || 'me', name: 'You' }] }}
                        currentUserId={currentUserId || 'me'}
                        onPress={() => Alert.alert('Demo match', 'This is a placeholder to show how matches will look. Start swiping to get real ones!')}
                      />
                    </View>
                  ))
              }
            </View>

            {/* Empty state */}
            {incoming.length === 0 && matches.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>💫</Text>
                <Text style={styles.emptyTitle}>Nothing yet</Text>
                <Text style={styles.emptySubtitle}>
                  Post an activity and start swiping — connections start here.
                </Text>
              </View>
            )}
          </>
        }
        keyExtractor={() => 'header'}
        renderItem={null}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.text },
  headerBtn: { padding: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  sectionSubtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 14, lineHeight: 18 },
  badge: {
    backgroundColor: colors.primary,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.white },

  // Incoming card
  incomingCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  incomingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  categoryDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  incomingInfo: { flex: 1 },
  incomingName: { fontSize: 15, fontWeight: '700', color: colors.text },
  incomingActivity: { fontSize: 13, color: colors.textSecondary, marginTop: 2, lineHeight: 18 },
  incomingTime: { fontSize: 11, color: colors.textLight, marginTop: 3, fontWeight: '500' },
  incomingActions: { flexDirection: 'row', gap: 8, marginLeft: 8 },
  miniBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBtnDecline: { backgroundColor: colors.danger + '15', borderWidth: 1, borderColor: colors.danger + '30' },
  miniBtnAccept: { backgroundColor: colors.primary, shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 4 },

  // Match card
  matchCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  matchAvatarWrap: { position: 'relative' },
  matchDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  matchInfo: { flex: 1 },
  matchName: { fontSize: 15, fontWeight: '700', color: colors.text },
  matchActivity: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  matchTime: { fontSize: 11, color: colors.textLight, marginTop: 3, fontWeight: '500' },
  matchChevron: {
    width: 36,
    height: 36,
    backgroundColor: colors.primaryPale,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyState: { alignItems: 'center', marginTop: 40, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
