import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../services/api';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

export default function UserProfileScreen({ route, navigation }) {
  const { userId } = route.params;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoIndex, setPhotoIndex] = useState(0);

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

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Photo section */}
        <View style={styles.photoSection}>
          {photos ? (
            <Image
              source={{ uri: photos[photoIndex] }}
              style={styles.photo}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.photo}
            >
              <Text style={styles.noPhotoInitial}>
                {user.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </LinearGradient>
          )}

          {/* Gradient overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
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
              {user.name}{user.age ? `, ${user.age}` : ''}
            </Text>
            {user.location?.city ? (
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.locationText}>
                  {user.location.city}{user.location.state ? `, ${user.location.state}` : ''}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Photo dots */}
          {photos && photos.length > 1 && (
            <View style={styles.photoDots}>
              {photos.map((_, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.photoDot, i === photoIndex && styles.photoDotActive]}
                  onPress={() => setPhotoIndex(i)}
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

          {/* Interests */}
          {user.interests?.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Into</Text>
              <View style={styles.interestWrap}>
                {user.interests.map((interest) => (
                  <View key={interest} style={styles.interestChip}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Divider spacer */}
          <View style={{ height: 32 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: { fontSize: 16, color: colors.textSecondary },
  photoSection: {
    width,
    height: width * 1.1,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoInitial: {
    fontSize: 80,
    fontWeight: '900',
    color: colors.white,
    opacity: 0.6,
  },
  photoGradient: {
    ...StyleSheet.absoluteFillObject,
  },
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
  photoOverlay: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  photoName: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  photoDots: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 54,
  },
  photoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  photoDotActive: {
    backgroundColor: colors.white,
    width: 16,
  },
  content: {
    padding: 24,
    backgroundColor: colors.white,
    borderTopLeftRadius: 0,
  },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  bio: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  interestWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: colors.primaryPale,
    borderRadius: 20,
  },
  interestText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});
