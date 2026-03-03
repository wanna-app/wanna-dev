import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '🗺️',
    title: 'Discover activities,\nnot just faces.',
    subtitle:
      "Browse real plans — concerts, hikes, hidden restaurants — and swipe on what genuinely excites you.",
  },
  {
    id: '2',
    emoji: '👋',
    title: 'Wanna…?',
    subtitle:
      "Post an activity you've been dying to try. One at a time. Real plans, not profiles.",
  },
  {
    id: '3',
    emoji: '✨',
    title: 'Connect over\nshared experiences.',
    subtitle:
      "When someone wants to join your plan, you decide. Great conversations start with a great idea.",
  },
];

export default function OnboardingScreen({ navigation }) {
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const currentIndex = useRef(0);

  const goNext = () => {
    if (currentIndex.current < slides.length - 1) {
      currentIndex.current += 1;
      flatListRef.current?.scrollToIndex({ index: currentIndex.current, animated: true });
    } else {
      navigation.navigate('Register');
    }
  };

  return (
    <LinearGradient colors={[colors.primaryDark, colors.primary, '#9B94FF']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        {/* Logo */}
        <View style={styles.logoRow}>
          <Text style={styles.logo}>wanna</Text>
        </View>

        {/* Slides */}
        <Animated.FlatList
          ref={flatListRef}
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          onMomentumScrollEnd={(e) => {
            currentIndex.current = Math.round(e.nativeEvent.contentOffset.x / width);
          }}
          renderItem={({ item }) => (
            <View style={styles.slide}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          )}
        />

        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, i) => {
            const opacity = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            const scaleX = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [1, 2.5, 1],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { opacity, transform: [{ scaleX }] }]}
              />
            );
          })}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>Get started</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.white} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
            <Text style={styles.loginLink}>
              Already have an account?{' '}
              <Text style={styles.loginLinkBold}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24 },
  logoRow: { paddingTop: 16, alignItems: 'center' },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: -1,
  },
  slide: {
    width,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginTop: -40,
  },
  emoji: { fontSize: 72, marginBottom: 28 },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
    lineHeight: 25,
    paddingHorizontal: 12,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  actions: { paddingBottom: 40, gap: 16 },
  primaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.white,
  },
  loginLink: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  loginLinkBold: {
    color: colors.white,
    fontWeight: '700',
  },
});
