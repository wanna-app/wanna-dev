import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  ScrollView as HScroll,
} from 'react-native';
import { Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../services/api';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');
const PHOTO_HEIGHT = width * 1.1;

const LIFESTYLE_ICONS = {
  drinkingPreference: 'wine-outline',
  marijuanaPreference: 'leaf-outline',
  starSign: 'star-outline',
};

export default function UserProfileScreen({ route, navigation }) {
  const { userId, isOwner } = route.params;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoIndex, setPhotoIndex] = useState(0);
  const photoScrollRef = useRef(null);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${userId}`);
      setUser(data);
    } catch (err) {
      console.log('Fetch user error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Could not load profile.</Text>
      </View>
    );
  }

  const photos = user.photos?.length > 0 ? user.photos : null;
  const allPhotos = photos || [];

  const handlePhotoScroll = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setPhotoIndex(index);
  };

  const lifestyleItems = [
    user.drinkingPreference && { label: 'Drinking', value: user.drinkingPreference, icon: 'wine-outline' },
    user.marijuanaPreference && { label: 'Marijuana', value: user.marijuanaPreference, icon: 'leaf-outline' },
    user.starSign && { label: 'Star sign', value: user.starSign, icon: 'star-outline' },
  ].filter(Boolean);

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Swipeable photo section */}
        <View style={styles.photoSection}>
          {allPhotos.length > 0 ? (
            <ScrollView
              ref={photoScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handlePhotoScroll}
              scrollEventThrottle={16}
              style={{ width, height: PHOTO_HEIGHT }}
            >
              {allPhotos.map((uri, i) => (
                <Image
                  key={i}
                  source={{ uri }}
                  style={{ width, height: PHOTO_HEIGHT }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={[styles.photo, { width, height: PHOTO_HEIGHT }]}
            >
              <Text style={styles.noPhotoInitial}>
                {user.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </LinearGradient>
          )}

          {/* Gradient overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.72)']}
            style={styles.photoGradient}
          />

          {/* Close button */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="close" size={20} color={colors.white} />
          </TouchableOpacity>

          {/* Name / age overlay */}
          <View style={styles.photoOverlay}>
            <Text style={styles.photoName}>
              {user.name?.split(' ')[0]}{user.age ? `, ${user.age}` : ''}
            </Text>
            <View style={styles.metaRow}>
              {user.location?.city ? (
                <View style={styles.metaItem}>
                  <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.metaText}>{user.location.city}</Text>
                </View>
              ) : null}
              {user.career ? (
                <View style={styles.metaItem}>
                  <Ionicons name="briefcase-outline" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.metaText}>{user.career}</Text>
                </View>
              ) : null}
              {user.university ? (
                <View style={styles.metaItem}>
                  <Ionicons name="school-outline" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.metaText}>{user.university}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Photo dots */}
          {allPhotos.length > 1 && (
            <View style={styles.photoDots}>
              {allPhotos.map((_, i) => (
                <View
                  key={i}
                  style={[styles.photoDot, i === photoIndex && styles.photoDotActive]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Bio */}
          {user.bio ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>About</Text>
              <Text style={styles.bio}>{user.bio}</Text>
            </View>
          ) : null}

          {/* Lifestyle */}
          {lifestyleItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Lifestyle</Text>
              <View style={styles.lifestyleGrid}>
                {lifestyleItems.map((item) => (
                  <View key={item.label} style={styles.lifestyleChip}>
                    <Ionicons name={item.icon} size={14} color={colors.primary} />
                    <Text style={styles.lifestyleLabel}>{item.label}</Text>
                    <Text style={styles.lifestyleValue}>{item.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Interests */}
          {user.interests?.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Into</Text>
              <View style={styles.chipWrap}>
                {user.interests.map((interest) => (
                  <View key={interest} style={styles.interestChip}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={{ height: 32 }} />
        </View>
      </ScrollView>

      {/* Edit button shown when viewing own profile */}
      {isOwner && (
        <View style={styles.editBar}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditProfile')}
            activeOpacity={0.85}
          >
            <Ionicons name="pencil-outline" size={18} color={colors.white} />
            <Text style={styles.editBtnText}>Edit profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  errorText: { fontSize: 16, color: colors.textSecondary },
  photoSection: { width, height: PHOTO_HEIGHT, position: 'relative' },
  photo: { alignItems: 'center', justifyContent: 'center' },
  noPhotoInitial: { fontSize: 80, fontWeight: '900', color: colors.white, opacity: 0.6 },
  photoGradient: { ...StyleSheet.absoluteFillObject },
  closeBtn: {
    position: 'absolute',
    top: 54,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoOverlay: { position: 'absolute', bottom: 24, left: 20, right: 20 },
  photoName: { fontSize: 32, fontWeight: '800', color: colors.white, marginBottom: 6 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  photoDots: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  photoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  photoDotActive: { backgroundColor: colors.white, width: 18, borderRadius: 3 },
  content: { padding: 24, backgroundColor: colors.white },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  bio: { fontSize: 16, color: colors.text, lineHeight: 24 },
  lifestyleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lifestyleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  lifestyleLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  lifestyleValue: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  interestChip: { paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.primaryPale, borderRadius: 20 },
  interestText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  editBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 28,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  editBtn: {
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
  editBtnText: { fontSize: 16, fontWeight: '800', color: colors.white },
});
