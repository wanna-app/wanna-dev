import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import Input from '../components/Input';
import Button from '../components/Button';

const ALL_INTERESTS = [
  'Food', 'Music', 'Hiking', 'Art', 'Travel', 'Coffee', 'Wine',
  'Books', 'Film', 'Fitness', 'Tech', 'Photography', 'Gaming',
  'Yoga', 'Jazz', 'Bars', 'Design', 'Architecture', 'Running', 'Concerts',
];

const STEPS = ['basics', 'interests', 'about'];

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Step 0 — basics
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');

  // Step 1 — interests
  const [selectedInterests, setSelectedInterests] = useState([]);

  // Step 2 — about
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!name.trim()) e.name = 'Name is required';
      if (!email.trim()) e.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
      if (!password || password.length < 6) e.password = 'Password must be at least 6 characters';
      const ageNum = parseInt(age);
      if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
        e.age = 'You must be 18 or older';
      }
    }
    if (step === 1 && selectedInterests.length < 3) {
      e.interests = 'Pick at least 3 interests';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleRegister();
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        age: parseInt(age),
        bio: bio.trim(),
        interests: selectedInterests,
        location: { city: city.trim(), state: '' },
        photos: [`https://i.pravatar.cc/400?u=${email}`],
      });
    } catch (err) {
      Alert.alert('Registration failed', err.message);
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <TouchableOpacity
            onPress={() => (step > 0 ? setStep(step - 1) : navigation.goBack())}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>

          {/* Progress */}
          <View style={styles.progressRow}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.progressBar, i <= step && styles.progressBarActive]}
              />
            ))}
          </View>

          {/* Step 0: Basics */}
          {step === 0 && (
            <View>
              <Text style={styles.appName}>wanna</Text>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>Let's start with the basics.</Text>
              <View style={styles.form}>
                <Input
                  label="Full name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Alex Johnson"
                  error={errors.name}
                />
                <Input
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email}
                />
                <Input
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="6+ characters"
                  secureTextEntry
                  error={errors.password}
                />
                <Input
                  label="Age"
                  value={age}
                  onChangeText={setAge}
                  placeholder="25"
                  keyboardType="number-pad"
                  error={errors.age}
                />
              </View>
            </View>
          )}

          {/* Step 1: Interests */}
          {step === 1 && (
            <View>
              <Text style={styles.title}>What are you into?</Text>
              <Text style={styles.subtitle}>
                Pick at least 3 — this helps us find the right people for your activities.
              </Text>
              {errors.interests ? (
                <Text style={styles.interestError}>{errors.interests}</Text>
              ) : null}
              <View style={styles.interestGrid}>
                {ALL_INTERESTS.map((interest) => {
                  const selected = selectedInterests.includes(interest);
                  return (
                    <TouchableOpacity
                      key={interest}
                      style={[styles.interestChip, selected && styles.interestChipSelected]}
                      onPress={() => toggleInterest(interest)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.interestText,
                          selected && styles.interestTextSelected,
                        ]}
                      >
                        {interest}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Step 2: About */}
          {step === 2 && (
            <View>
              <Text style={styles.title}>Tell people\nabout yourself.</Text>
              <Text style={styles.subtitle}>
                A short bio and your city help others decide to join your plans.
              </Text>
              <View style={styles.form}>
                <Input
                  label="Bio"
                  value={bio}
                  onChangeText={setBio}
                  placeholder="NYC transplant. Big into live music and trying new restaurants. Ask me about my hiking bucket list."
                  multiline
                  numberOfLines={4}
                />
                <Input
                  label="City"
                  value={city}
                  onChangeText={setCity}
                  placeholder="New York"
                />
              </View>
            </View>
          )}

          {/* CTA */}
          <Button
            title={step < STEPS.length - 1 ? 'Continue' : 'Create account'}
            onPress={handleNext}
            loading={loading}
            style={{ marginTop: 24 }}
          />

          {step === 0 && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
                <Text style={styles.footerLink}>Log in</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 12 },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 12,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 28,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  progressBarActive: {
    backgroundColor: colors.primary,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  form: { gap: 0 },
  interestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  interestChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  interestText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  interestTextSelected: {
    color: colors.white,
  },
  interestError: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: { fontSize: 15, color: colors.textSecondary },
  footerLink: { fontSize: 15, fontWeight: '700', color: colors.primary },
});
