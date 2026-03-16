import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

function SettingRow({ icon, label, onPress, destructive }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.rowIcon, destructive && styles.rowIconDanger]}>
        <Ionicons name={icon} size={18} color={destructive ? colors.danger : colors.primary} />
      </View>
      <Text style={[styles.rowLabel, destructive && styles.rowLabelDanger]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.group}>
          <SettingRow
            icon="pencil-outline"
            label="Edit profile"
            onPress={() => navigation.navigate('EditProfile')}
          />
        </View>

        <Text style={styles.sectionLabel}>Notifications</Text>
        <View style={styles.group}>
          <SettingRow
            icon="notifications-outline"
            label="Push notifications"
            onPress={() => Linking.openURL('app-settings:')}
          />
        </View>

        <Text style={styles.sectionLabel}>Support</Text>
        <View style={styles.group}>
          <SettingRow
            icon="help-circle-outline"
            label="Help & FAQ"
            onPress={() => Alert.alert('Help & FAQ', 'For support, email us at hello@wanna.app')}
          />
          <SettingRow
            icon="document-text-outline"
            label="Privacy policy"
            onPress={() => Alert.alert('Privacy Policy', 'Coming soon — we take your privacy seriously and will publish our full policy before launch.')}
          />
          <SettingRow
            icon="shield-outline"
            label="Terms of service"
            onPress={() => Alert.alert('Terms of Service', 'Coming soon — full terms will be published before launch.')}
          />
        </View>

        <Text style={styles.sectionLabel}>Danger zone</Text>
        <View style={styles.group}>
          <SettingRow
            icon="log-out-outline"
            label="Log out"
            onPress={handleLogout}
            destructive
          />
        </View>

        <Text style={styles.versionText}>Wanna · Beta</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  scroll: { padding: 20, paddingTop: 8 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 8,
  },
  group: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: '#FFEDEC' },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.text },
  rowLabelDanger: { color: colors.danger },
  versionText: {
    fontSize: 13,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: 32,
  },
});
