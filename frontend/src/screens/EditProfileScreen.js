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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors } from '../theme/colors';
import Input from '../components/Input';
import Button from '../components/Button';

const ALL_INTERESTS = [
  'Architecture', 'Art', 'Bars', 'Books', 'Coffee', 'Concerts',
  'Design', 'Film', 'Fitness', 'Food', 'Gaming', 'Hiking',
  'Jazz', 'Music', 'Photography', 'Running', 'Tech', 'Travel',
  'Wine', 'Yoga',
];

const PREFERENCE_OPTIONS = ['Never', 'Rarely', 'Sometimes', 'Often'];

const STAR_SIGNS = [
  'Aquarius', 'Aries', 'Cancer', 'Capricorn', 'Gemini', 'Leo',
  'Libra', 'Pisces', 'Sagittarius', 'Scorpio', 'Taurus', 'Virgo',
];

const GENDER_OPTIONS = ['Men', 'Women', 'Non-binary', 'Everyone'];
const LOOKING_FOR_OPTIONS = ['Dates', 'Friends', 'Networking'];

export default function EditProfileScreen({ navigation }) {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age?.toString() || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.location?.city || '');
  const [career, setCareer] = useState(user?.career || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [interests, setInterests] = useState(user?.interests || []);
  const [drinkingPreference, setDrinkingPreference] = useState(user?.drinkingPreference || '');
  const [marijuanaPreference, setMarijuanaPreference] = useState(user?.marijuanaPreference || '');
  const [starSign, setStarSign] = useState(user?.starSign || '');
  const [ageMin, setAgeMin] = useState(user?.preferences?.ageMin?.toString() || '18');
  const [ageMax, setAgeMax] = useState(user?.preferences?.ageMax?.toString() || '60');
  const [maxDistance, setMaxDistance] = useState(user?.preferences?.maxDistance?.toString() || '50');
  const [genders, setGenders] = useState(user?.preferences?.genders || []);
  const [lookingFor, setLookingFor] = useState(user?.preferences?.lookingFor || []);
  const [photos, setPhotos] = useState(user?.photos || []);
  const [loading, setLoading] = useState(false);

  const pickPhoto = async (index) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library in Settings.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      const uri = result.assets[0].uri;
      setPhotos((prev) => {
        const next = [...prev];
        next[index] = uri;
        return next;
      });
    }
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const toggleGender = (gender) => {
    setGenders((prev) =>
      prev.includes(gender) ? prev.filter((g) => g !== gender) : [...prev, gender]
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Oops', 'Name is required.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: name.trim(),
        age: parseInt(age) || user?.age,
        bio: bio.trim(),
        interests,
        location: { city: city.trim(), state: '' },
        photos,
        career: career.trim(),
        university: university.trim(),
        drinkingPreference,
        marijuanaPreference,
        starSign,
        preferences: {
          ageMin: parseInt(ageMin) || 18,
          ageMax: parseInt(ageMax) || 60,
          maxDistance: parseInt(maxDistance) || 50,
          genders,
          lookingFor,
        },
      });
      updateUser(data);
      Alert.alert('Saved!', 'Your profile has been updated.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const SectionLabel = ({ title }) => (
    <Text style={styles.sectionLabel}>{title}</Text>
  );

  const OptionChips = ({ options, selected, onToggle, single }) => (
    <View style={styles.chipGrid}>
      {options.map((opt) => {
        const active = single ? selected === opt : selected.includes(opt);
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, active && styles.chipSelected]}
            onPress={() => onToggle(opt)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, active && styles.chipTextSelected]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit profile</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Basics */}
          <SectionLabel title="Basics" />
          <Input label="First name" value={name} onChangeText={setName} placeholder="First name only" />
          <Input
            label="Age"
            value={age}
            onChangeText={setAge}
            placeholder="25"
            keyboardType="number-pad"
          />
          <Input
            label="Bio"
            value={bio}
            onChangeText={setBio}
            placeholder="Tell people who you are and what you're into…"
            multiline
            numberOfLines={4}
          />
          <Input
            label="City"
            value={city}
            onChangeText={setCity}
            placeholder="New York"
          />

          {/* Career & Education */}
          <SectionLabel title="Career & Education" />
          <Input
            label="Career (optional)"
            value={career}
            onChangeText={setCareer}
            placeholder="e.g. Product designer"
          />
          <Input
            label="University (optional)"
            value={university}
            onChangeText={setUniversity}
            placeholder="e.g. NYU"
          />

          {/* Lifestyle */}
          <SectionLabel title="Lifestyle" />
          <Text style={styles.fieldLabel}>Drinking</Text>
          <OptionChips
            options={PREFERENCE_OPTIONS}
            selected={drinkingPreference}
            onToggle={(opt) => setDrinkingPreference(drinkingPreference === opt ? '' : opt)}
            single
          />
          <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Marijuana</Text>
          <OptionChips
            options={PREFERENCE_OPTIONS}
            selected={marijuanaPreference}
            onToggle={(opt) => setMarijuanaPreference(marijuanaPreference === opt ? '' : opt)}
            single
          />
          <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Star sign</Text>
          <OptionChips
            options={STAR_SIGNS}
            selected={starSign}
            onToggle={(opt) => setStarSign(starSign === opt ? '' : opt)}
            single
          />

          {/* Interests */}
          <SectionLabel title="Interests" />
          <OptionChips
            options={ALL_INTERESTS}
            selected={interests}
            onToggle={toggleInterest}
            single={false}
          />

          {/* Photos */}
          <SectionLabel title="Photos" />
          <View style={styles.photoGrid}>
            {[...Array(7)].map((_, i) => {
              const uri = photos[i];
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.photoSlot, i === 0 && styles.photoSlotMain]}
                  onPress={() => pickPhoto(i)}
                  activeOpacity={0.8}
                >
                  {uri ? (
                    <>
                      <Image source={{ uri }} style={styles.photoThumb} />
                      <TouchableOpacity
                        style={styles.removePhotoBtn}
                        onPress={() => removePhoto(i)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle" size={20} color={colors.danger} />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Ionicons name="camera-outline" size={i === 0 ? 28 : 20} color={colors.textLight} />
                      {i === 0 && <Text style={styles.photoMainLabel}>Main</Text>}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Looking for */}
          <SectionLabel title="Looking for" />
          <OptionChips
            options={LOOKING_FOR_OPTIONS}
            selected={lookingFor}
            onToggle={(opt) =>
              setLookingFor((prev) =>
                prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
              )
            }
            single={false}
          />

          {/* Matching preferences */}
          <SectionLabel title="I'm interested in" />
          <OptionChips
            options={GENDER_OPTIONS}
            selected={genders}
            onToggle={toggleGender}
            single={false}
          />

          <SectionLabel title="Age range" />
          <View style={styles.ageRangeRow}>
            <View style={{ flex: 1 }}>
              <Input
                label="Min age"
                value={ageMin}
                onChangeText={setAgeMin}
                keyboardType="number-pad"
                placeholder="18"
              />
            </View>
            <Text style={styles.ageRangeDash}>–</Text>
            <View style={{ flex: 1 }}>
              <Input
                label="Max age"
                value={ageMax}
                onChangeText={setAgeMax}
                keyboardType="number-pad"
                placeholder="60"
              />
            </View>
          </View>

          <Input
            label="Max distance (miles)"
            value={maxDistance}
            onChangeText={setMaxDistance}
            keyboardType="number-pad"
            placeholder="50"
          />

          <Button
            title="Save changes"
            onPress={handleSave}
            loading={loading}
            style={{ marginTop: 12 }}
          />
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
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipTextSelected: { color: colors.white },
  ageRangeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ageRangeDash: { fontSize: 20, color: colors.textSecondary, paddingTop: 18 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  photoSlot: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: colors.borderLight,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  photoSlotMain: { width: 140, height: 140, borderRadius: 16 },
  photoThumb: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  photoMainLabel: { fontSize: 11, color: colors.textLight, fontWeight: '600' },
  removePhotoBtn: { position: 'absolute', top: 4, right: 4 },
});
