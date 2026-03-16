import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, getCategoryStyle } from '../theme/colors';
import Input from '../components/Input';
import Button from '../components/Button';

const CATEGORIES = [
  'Arts & Culture',
  'Bars & Nightlife',
  'Books & Learning',
  'Fitness & Sports',
  'Food & Dining',
  'Gaming & Tech',
  'Movies & Shows',
  'Music & Concerts',
  'Outdoors & Adventure',
  'Other',
  'Travel',
];

export default function CreateActivityScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Give your activity a title';
    if (!category) e.category = 'Pick a category';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const cat = getCategoryStyle(category);
      await api.post('/activities', {
        title: title.trim(),
        category,
        description: description.trim(),
        date: date ? new Date(date).toISOString() : undefined,
        location: location.trim(),
        imageUrl: imageUrl.trim(),
      });
      Alert.alert(
        'Activity posted! 🎉',
        'People can now discover and swipe on your activity.',
        [{ text: 'Nice!', onPress: () => { resetForm(); navigation.navigate('Discover'); } }]
      );
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setDescription('');
    setDate('');
    setImageUrl('');
    setLocation('');
    setErrors({});
  };

  const selectedCat = category ? getCategoryStyle(category) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Post an activity</Text>
            <Text style={styles.headerSubtitle}>
              Share something you want to do — let the right person find you.
            </Text>
          </View>

          {/* Preview */}
          <View
            style={[
              styles.preview,
              { backgroundColor: selectedCat ? selectedCat.bg : colors.primaryPale },
            ]}
          >
            <Text style={styles.previewEmoji}>{selectedCat?.emoji || '✨'}</Text>
            <View>
              <Text style={styles.previewWanna}>Wanna…</Text>
              <Text style={styles.previewTitle} numberOfLines={2}>
                {title || 'Your activity here'}
              </Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.titleFieldWrap}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Activity title"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Try the new ramen place on 1st Ave"
                  error={errors.title}
                />
              </View>
              <Text style={styles.titleSuffix}>?</Text>
            </View>

            {/* Category picker */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Category</Text>
              {errors.category ? (
                <Text style={styles.fieldError}>{errors.category}</Text>
              ) : null}
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => {
                  const style = getCategoryStyle(cat);
                  const selected = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryChip,
                        selected && { backgroundColor: style.bg, borderColor: style.bg },
                      ]}
                      onPress={() => setCategory(cat)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.categoryEmoji}>{style.emoji}</Text>
                      <Text
                        style={[
                          styles.categoryLabel,
                          selected && { color: colors.white, fontWeight: '700' },
                        ]}
                        numberOfLines={1}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <Input
              label="Description (optional)"
              value={description}
              onChangeText={setDescription}
              placeholder="Tell people why this sounds fun — what you're hoping for, what the vibe will be like…"
              multiline
              numberOfLines={4}
            />

            <Input
              label="Date (optional)"
              value={date}
              onChangeText={setDate}
              placeholder="e.g. Saturday March 15 or 2025-03-15"
            />

            <Input
              label="Location (optional)"
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Brooklyn Boulders, Chelsea, NYC"
            />

            <Input
              label="Photo URL or link (optional)"
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="e.g. https://example.com/photo.jpg or event link"
              autoCapitalize="none"
              keyboardType="url"
            />

            <Button
              title="Post activity"
              onPress={handleCreate}
              loading={loading}
              style={{ marginTop: 8 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 20, paddingBottom: 40 },
  header: { marginBottom: 20 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },

  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
  },
  previewEmoji: { fontSize: 40 },
  previewWanna: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: 2 },
  previewTitle: { fontSize: 18, fontWeight: '800', color: colors.white, maxWidth: 220, lineHeight: 24 },

  form: { gap: 4 },
  titleFieldWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  titleSuffix: { fontSize: 28, fontWeight: '800', color: colors.primary, paddingTop: 18, alignSelf: 'flex-start' },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldError: { fontSize: 12, color: colors.danger, fontWeight: '500', marginBottom: 6 },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  categoryEmoji: { fontSize: 14 },
  categoryLabel: { fontSize: 13, fontWeight: '500', color: colors.text },
});
