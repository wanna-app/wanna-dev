import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, getCategoryStyle } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CARD_WIDTH = SCREEN_WIDTH - 32;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.62;

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function ActivityCard({ activity, onCreatorPress, style }) {
  if (!activity) return null;

  const { title, category, description, date, location, imageUrl, creator } = activity;
  const catStyle = getCategoryStyle(category);

  return (
    <View style={[styles.card, style]}>
      {/* Header image with gradient overlay */}
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <ImageBackground
            source={{ uri: imageUrl }}
            style={styles.image}
            imageStyle={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.75)']}
              style={styles.imageGradient}
            />
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryEmoji}>{catStyle.emoji}</Text>
              <Text style={styles.categoryText}>{category}</Text>
            </View>
            <View style={styles.imageTitle}>
              <Text style={styles.wannaLabel}>Wanna…</Text>
              <Text style={styles.titleOnImage} numberOfLines={2}>
                {title}
              </Text>
            </View>
          </ImageBackground>
        ) : (
          <LinearGradient
            colors={[catStyle.bg, catStyle.bg + 'CC']}
            style={styles.gradientFallback}
          >
            <Text style={styles.fallbackEmoji}>{catStyle.emoji}</Text>
            <View style={styles.categoryBadgeOnGradient}>
              <Text style={styles.categoryText}>{category}</Text>
            </View>
            <View style={styles.imageTitle}>
              <Text style={styles.wannaLabel}>Wanna…</Text>
              <Text style={styles.titleOnImage} numberOfLines={2}>
                {title}
              </Text>
            </View>
          </LinearGradient>
        )}
      </View>

      {/* Card body */}
      <View style={styles.body}>
        {/* Date + Location */}
        <View style={styles.metaRow}>
          {date ? (
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.primary} />
              <Text style={styles.metaText}>{formatDate(date)}</Text>
            </View>
          ) : null}
          {location ? (
            <View style={[styles.metaItem, { flex: 1 }]}>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
              <Text style={styles.metaText} numberOfLines={1}>
                {location}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Description */}
        {description ? (
          <Text style={styles.description} numberOfLines={3}>
            {description}
          </Text>
        ) : null}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Creator row */}
        <TouchableOpacity
          style={styles.creatorRow}
          onPress={() => onCreatorPress && onCreatorPress(creator)}
          activeOpacity={0.7}
        >
          {creator?.photos?.[0] ? (
            <Image source={{ uri: creator.photos[0] }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {creator?.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
          <View style={styles.creatorInfo}>
            <Text style={styles.creatorName}>
              {creator?.name || 'Someone'}{creator?.age ? `, ${creator.age}` : ''}
            </Text>
            {creator?.location?.city ? (
              <Text style={styles.creatorLocation}>
                <Ionicons name="location-outline" size={11} color={colors.textSecondary} />
                {' '}{creator.location.city}
              </Text>
            ) : null}
          </View>
          <View style={styles.viewProfileChip}>
            <Text style={styles.viewProfileText}>View profile</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.primary} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: colors.white,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  imageContainer: {
    height: CARD_HEIGHT * 0.52,
  },
  image: {
    flex: 1,
    justifyContent: 'space-between',
  },
  imageGradient: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  gradientFallback: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
  },
  fallbackEmoji: {
    fontSize: 48,
    alignSelf: 'center',
    marginTop: 20,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    margin: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  categoryBadgeOnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  categoryEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  imageTitle: {
    padding: 16,
    paddingBottom: 18,
  },
  wannaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  titleOnImage: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.white,
    lineHeight: 28,
  },
  body: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
    flexShrink: 1,
  },
  description: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 10,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.primaryPale,
  },
  avatarFallback: {
    backgroundColor: colors.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  creatorInfo: {
    flex: 1,
  },
  creatorName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  creatorLocation: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  viewProfileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 2,
  },
  viewProfileText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
});
