import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { colors, getCategoryStyle } from '../theme/colors';

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function TrendingScreen({ navigation }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchTrending();
    }, [])
  );

  const fetchTrending = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/activities/trending');
      setActivities(data);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Trending</Text>
        <Text style={styles.subtitle}>What people are doing right now</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : activities.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>🔥</Text>
          <Text style={styles.emptyTitle}>Nothing trending yet</Text>
          <Text style={styles.emptySubtitle}>Be the first to post an activity!</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {activities.map((activity, index) => {
            const cat = getCategoryStyle(activity.category);
            return (
              <TouchableOpacity
                key={activity._id}
                style={styles.card}
                onPress={() => navigation.navigate('ActivityDetail', { activity })}
                activeOpacity={0.85}
              >
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>#{index + 1}</Text>
                </View>
                <View style={[styles.iconWrap, { backgroundColor: cat.light }]}>
                  <Text style={styles.emoji}>{cat.emoji}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{activity.title}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.category}>{activity.category}</Text>
                    {activity.date ? (
                      <>
                        <Text style={styles.dot}> · </Text>
                        <Text style={styles.date}>{formatDate(activity.date)}</Text>
                      </>
                    ) : null}
                  </View>
                  {activity.creator?.name ? (
                    <Text style={styles.creator}>by {activity.creator.name}</Text>
                  ) : null}
                </View>
                {activity.likeCount > 0 && (
                  <View style={styles.likePill}>
                    <Ionicons name="heart" size={11} color={colors.primary} />
                    <Text style={styles.likeCount}>{activity.likeCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  emptySubtitle: { fontSize: 14, color: colors.textSecondary },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  rankBadge: {
    width: 28,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textLight,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  info: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  category: { fontSize: 12, color: colors.textSecondary },
  dot: { fontSize: 12, color: colors.textLight },
  date: { fontSize: 12, color: colors.textSecondary },
  creator: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  likeCount: { fontSize: 12, fontWeight: '700', color: colors.primary },
});
