import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../services/api';
import { colors, getCategoryStyle } from '../theme/colors';

const { width } = Dimensions.get('window');

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function ActivityDetailScreen({ route, navigation }) {
  const { activity } = route.params;
  const cat = getCategoryStyle(activity.category);
  const [actioned, setActioned] = useState(false);

  const handleLike = async () => {
    try {
      await api.post(`/activities/${activity._id}/like`);
      setActioned('liked');
      Alert.alert('Wanna go! 🎉', 'The activity creator will see your interest in their Matches tab.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      if (err.response?.data?.message?.includes('Already')) {
        Alert.alert('Already liked', "You've already expressed interest in this activity.");
      } else {
        Alert.alert('Error', err.message);
      }
    }
  };

  const handlePass = async () => {
    try {
      await api.post(`/activities/${activity._id}/pass`);
      setActioned('passed');
      navigation.goBack();
    } catch (_) {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero header */}
        <LinearGradient colors={[cat.bg, cat.bg + 'CC']} style={styles.hero}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="close" size={20} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.heroEmoji}>{cat.emoji}</Text>
          <Text style={styles.wannaLabel}>Wanna…</Text>
          <Text style={styles.heroTitle}>{activity.title}?</Text>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{activity.category}</Text>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Meta row */}
          <View style={styles.metaRow}>
            {activity.date ? (
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={15} color={colors.textSecondary} />
                <Text style={styles.metaText}>{formatDate(activity.date)}</Text>
              </View>
            ) : null}
            {activity.location ? (
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={15} color={colors.textSecondary} />
                <Text style={styles.metaText}>{activity.location}</Text>
              </View>
            ) : null}
          </View>

          {/* Description */}
          {activity.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>About this activity</Text>
              <Text style={styles.description}>{activity.description}</Text>
            </View>
          ) : null}

          {/* Creator */}
          {activity.creator ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Posted by</Text>
              <TouchableOpacity
                style={styles.creatorRow}
                onPress={() => navigation.navigate('UserProfile', { userId: activity.creator._id })}
                activeOpacity={0.8}
              >
                <View style={styles.creatorAvatar}>
                  <Text style={styles.creatorInitial}>
                    {activity.creator.name?.charAt(0)?.toUpperCase() || '?'}
                  </Text>
                </View>
                <View style={styles.creatorInfo}>
                  <Text style={styles.creatorName}>
                    {activity.creator.name}{activity.creator.age ? `, ${activity.creator.age}` : ''}
                  </Text>
                  {activity.creator.location?.city ? (
                    <Text style={styles.creatorLocation}>{activity.creator.location.city}</Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={{ height: 24 }} />
        </View>
      </ScrollView>

      {/* Action buttons */}
      {!actioned && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.passBtn} onPress={handlePass} activeOpacity={0.8}>
            <Ionicons name="close" size={26} color={colors.danger} />
            <Text style={styles.passBtnText}>Pass</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.likeBtn} onPress={handleLike} activeOpacity={0.8}>
            <Ionicons name="heart" size={22} color={colors.white} />
            <Text style={styles.likeBtnText}>Wanna go!</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  hero: {
    width,
    paddingTop: 64,
    paddingBottom: 36,
    paddingHorizontal: 24,
    alignItems: 'flex-start',
  },
  closeBtn: {
    position: 'absolute',
    top: 54,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 48, marginBottom: 12 },
  wannaLabel: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  heroTitle: { fontSize: 30, fontWeight: '900', color: colors.white, lineHeight: 36, marginBottom: 16 },
  categoryPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  categoryPillText: { fontSize: 13, fontWeight: '600', color: colors.white },
  content: { padding: 24, backgroundColor: colors.white },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  description: { fontSize: 16, color: colors.text, lineHeight: 24 },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  creatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInitial: { fontSize: 18, fontWeight: '800', color: colors.primary },
  creatorInfo: { flex: 1 },
  creatorName: { fontSize: 15, fontWeight: '700', color: colors.text },
  creatorLocation: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 36,
    gap: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  passBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: colors.danger + '55',
    borderRadius: 16,
    paddingVertical: 14,
    backgroundColor: colors.white,
  },
  passBtnText: { fontSize: 16, fontWeight: '700', color: colors.danger },
  likeBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  likeBtnText: { fontSize: 16, fontWeight: '800', color: colors.white },
});
