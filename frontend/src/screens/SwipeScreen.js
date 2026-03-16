import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { colors } from '../theme/colors';
import ActivityCard from '../components/ActivityCard';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.28;
const CARD_WIDTH = SCREEN_WIDTH;

export default function SwipeScreen({ navigation }) {
  const [activities, setActivities] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null); // 'like' | 'pass'

  const pan = useRef(new Animated.ValueXY()).current;
  const cardScale = useRef(new Animated.Value(0.95)).current;

  useFocusEffect(
    useCallback(() => {
      fetchFeed();
    }, [])
  );

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/activities/feed');
      setActivities(data);
      setCurrentIndex(0);
      pan.setValue({ x: 0, y: 0 });
    } catch (err) {
      Alert.alert('Oops', 'Could not load activities. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  const rotate = pan.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-12deg', '0deg', '12deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = pan.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD * 0.5, SWIPE_THRESHOLD],
    outputRange: [0, 0.6, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = pan.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, -SWIPE_THRESHOLD * 0.5, 0],
    outputRange: [1, 0.6, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = pan.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD],
    outputRange: [1, 0.95, 1],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isAnimating,
      onMoveShouldSetPanResponder: (_, g) => !isAnimating && (Math.abs(g.dx) > Math.abs(g.dy)),
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          triggerSwipe('right');
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          triggerSwipe('left');
        } else if (Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5) {
          snapBack();
          handleCardTap();
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: () => {
        snapBack();
      },
    })
  ).current;

  const snapBack = () => {
    Animated.spring(pan, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: false,
      bounciness: 6,
    }).start();
  };

  const triggerSwipe = (direction) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActionFeedback(direction === 'right' ? 'like' : 'pass');

    const toX = direction === 'right' ? SCREEN_WIDTH * 1.6 : -SCREEN_WIDTH * 1.6;

    Animated.timing(pan, {
      toValue: { x: toX, y: pan.y._value },
      duration: 320,
      useNativeDriver: false,
    }).start(async () => {
      const activity = activities[currentIndex];
      if (activity) {
        try {
          if (direction === 'right') {
            await api.post(`/activities/${activity._id}/like`);
          } else {
            await api.post(`/activities/${activity._id}/pass`);
          }
        } catch (_) {
          // swipe already recorded or minor error — continue
        }
      }

      pan.setValue({ x: 0, y: 0 });
      setCurrentIndex((prev) => prev + 1);
      setIsAnimating(false);
      setActionFeedback(null);
    });
  };

  const handleCreatorPress = (creator) => {
    navigation.navigate('UserProfile', { userId: creator._id });
  };

  const handleCardTap = () => {
    if (currentActivity) {
      navigation.navigate('ActivityDetail', { activity: currentActivity });
    }
  };

  const currentActivity = activities[currentIndex];
  const nextActivity = activities[currentIndex + 1];
  const hasMore = currentIndex < activities.length;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Finding activities for you…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>wanna</Text>
      </View>

      {/* Card area */}
      <View style={styles.cardArea}>
        {!hasMore ? (
          /* Empty state */
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyTitle}>You're all caught up!</Text>
            <Text style={styles.emptySubtitle}>
              No more new activities right now. Post one of your own or check back soon.
            </Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchFeed} activeOpacity={0.8}>
              <Ionicons name="refresh" size={18} color={colors.white} />
              <Text style={styles.refreshBtnText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Next card (behind) */}
            {nextActivity && (
              <Animated.View
                style={[
                  styles.cardWrapper,
                  styles.cardBehind,
                  { transform: [{ scale: nextCardScale }] },
                ]}
              >
                <ActivityCard activity={nextActivity} />
              </Animated.View>
            )}

            {/* Current card (interactive) */}
            <Animated.View
              style={[
                styles.cardWrapper,
                {
                  transform: [
                    { translateX: pan.x },
                    { translateY: pan.y },
                    { rotate },
                  ],
                },
              ]}
              {...panResponder.panHandlers}
            >
              {/* WANNA GO overlay */}
              <Animated.View style={[styles.overlay, styles.overlayLike, { opacity: likeOpacity }]}>
                <View style={styles.overlayBadge}>
                  <Ionicons name="checkmark" size={28} color={colors.success} />
                  <Text style={[styles.overlayText, { color: colors.success }]}>WANNA GO</Text>
                </View>
              </Animated.View>

              {/* PASS overlay */}
              <Animated.View style={[styles.overlay, styles.overlayPass, { opacity: passOpacity }]}>
                <View style={styles.overlayBadge}>
                  <Ionicons name="close" size={28} color={colors.danger} />
                  <Text style={[styles.overlayText, { color: colors.danger }]}>PASS</Text>
                </View>
              </Animated.View>

              <ActivityCard
                activity={currentActivity}
                onCreatorPress={handleCreatorPress}
              />
            </Animated.View>
          </>
        )}
      </View>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  logo: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    width: CARD_WIDTH,
    top: 0,
    bottom: 0,
    alignItems: 'center',
  },
  cardBehind: {
    zIndex: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    borderRadius: 24,
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  overlayLike: {
    alignItems: 'flex-start',
    paddingLeft: 28,
  },
  overlayPass: {
    alignItems: 'flex-end',
    paddingRight: 28,
  },
  overlayBadge: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderWidth: 2.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  overlayText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  refreshBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
