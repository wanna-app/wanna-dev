import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors, getCategoryStyle } from '../theme/colors';

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [activities, setActivities] = useState([]);

  useFocusEffect(
    useCallback(() => {
      fetchMyActivities();
    }, [])
  );

  const fetchMyActivities = async () => {
    try {
      const { data } = await api.get('/activities/mine');
      setActivities(data);
    } catch (_) {}
  };

  const handleDeleteActivity = (activity) => {
    Alert.alert(
      'Delete activity?',
      `Remove "${activity.title}" from the feed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/activities/${activity._id}`);
              setActivities((prev) => prev.filter((a) => a._id !== activity._id));
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => navigation.navigate('EditProfile')}
              activeOpacity={0.7}
            >
              <Ionicons name="pencil-outline" size={18} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.headerBtn, { marginLeft: 8 }]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile card */}
        <View style={styles.profileCard}>
          {user?.photos?.[0] ? (
            <Image source={{ uri: user.photos[0] }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
          <Text style={styles.name}>
            {user?.name}{user?.age ? `, ${user.age}` : ''}
          </Text>
          {user?.location?.city ? (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.location}>
                {user.location.city}{user.location.state ? `, ${user.location.state}` : ''}
              </Text>
            </View>
          ) : null}
          {user?.bio ? (
            <Text style={styles.bio} numberOfLines={3}>
              {user.bio}
            </Text>
          ) : (
            <TouchableOpacity
              onPress={() => navigation.navigate('EditProfile')}
              style={styles.addBioBtn}
            >
              <Text style={styles.addBioText}>+ Add a bio</Text>
            </TouchableOpacity>
          )}

          {/* Interests */}
          {user?.interests?.length > 0 && (
            <View style={styles.interestWrap}>
              {user.interests.slice(0, 6).map((interest) => (
                <View key={interest} style={styles.interestChip}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* My Activities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your activities</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Post')}
              style={styles.postBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color={colors.white} />
              <Text style={styles.postBtnText}>Post new</Text>
            </TouchableOpacity>
          </View>

          {activities.length === 0 ? (
            <View style={styles.emptyActivities}>
              <Text style={styles.emptyEmoji}>🗺️</Text>
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptySubtitle}>
                Post your first activity and let people find you.
              </Text>
            </View>
          ) : (
            activities.map((activity) => {
              const cat = getCategoryStyle(activity.category);
              return (
                <View key={activity._id} style={styles.activityRow}>
                  <View style={[styles.activityIcon, { backgroundColor: cat.light }]}>
                    <Text style={styles.activityEmoji}>{cat.emoji}</Text>
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityTitle} numberOfLines={1}>
                      {activity.title}
                    </Text>
                    <View style={styles.activityMeta}>
                      <Text style={styles.activityCategory}>{activity.category}</Text>
                      {activity.date ? (
                        <>
                          <Text style={styles.dot}> · </Text>
                          <Text style={styles.activityDate}>{formatDate(activity.date)}</Text>
                        </>
                      ) : null}
                    </View>
                    <View style={styles.statusBadge}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor:
                              activity.status === 'matched'
                                ? colors.success
                                : activity.status === 'active'
                                ? colors.primary
                                : colors.textLight,
                          },
                        ]}
                      />
                      <Text style={styles.statusText}>
                        {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteActivity(activity)}
                    style={styles.deleteBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={16} color={colors.textLight} />
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.text },
  headerActions: { flexDirection: 'row' },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: colors.primaryPale,
    marginBottom: 12,
  },
  avatarFallback: {
    backgroundColor: colors.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontSize: 36, fontWeight: '800', color: colors.primary },
  name: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 12 },
  location: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  bio: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 14,
  },
  addBioBtn: { marginBottom: 12 },
  addBioText: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  interestWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
    marginTop: 4,
  },
  interestChip: {
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  interestText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  section: {},
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  postBtnText: { fontSize: 13, fontWeight: '700', color: colors.white },
  emptyActivities: { alignItems: 'center', paddingVertical: 32 },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityEmoji: { fontSize: 22 },
  activityInfo: { flex: 1 },
  activityTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 3 },
  activityMeta: { flexDirection: 'row', alignItems: 'center' },
  activityCategory: { fontSize: 12, color: colors.textSecondary },
  dot: { color: colors.textLight, fontSize: 12 },
  activityDate: { fontSize: 12, color: colors.textSecondary },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, color: colors.textSecondary, fontWeight: '500' },
  deleteBtn: { padding: 6 },
});
