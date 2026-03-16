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

export default function EditActivityScreen({ route, navigation }) {
  const { activity } = route.params;

  const [title, setTitle] = useState(activity.title || '');
  const [category, setCategory] = useState(activity.category || '');
  const [description, setDescription] = useState(activity.description || '');
  const [date, setDate] = useState(
    activity.date ? new Date(activity.date).toISOString().split('T')[0] : ''
  );
  const [location, setLocation] = useState(activity.location || '');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Give your activity a title';
    if (!category) e.category = 'Pick a category';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await api.put(`/activities/${activity._id}`, {
        title: title.trim(),
        category,
        description: description.trim(),
        date: date ? new Date(date).toISOString() : undefined,
        location: location.trim(),
      });
      Alert.alert('Updated!', 'Your activity has been updated.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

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
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit activity</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Title */}
          <Input
            label="Activity title"
            value={title}
            onChangeText={setTitle}
            placeholder="Try the new ramen place on 1st Ave"
            error={errors.title}
          />

          {/* Category picker */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Category</Text>
            {errors.category ? <Text style={styles.fieldError}>{errors.category}</Text> : null}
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
            placeholder="Tell people why this sounds fun…"
            multiline
            numberOfLines={4}
          />
          <Input
            label="Date (optional)"
            value={date}
            onChangeText={setDate}
            placeholder="e.g. 2025-03-15"
          />
          <Input
            label="Location (optional)"
            value={location}
            onChangeText={setLocation}
            placeholder="e.g. Brooklyn Boulders, NYC"
          />

          <Button title="Save changes" onPress={handleSave} loading={loading} style={{ marginTop: 8 }} />
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingTop: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginBottom: 8,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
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
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
