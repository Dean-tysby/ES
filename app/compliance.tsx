import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldCheck, Radio, MapPin, Lock, ChevronRight, CircleAlert } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';

type Permission = {
  key: 'system_lockdown' | 'background_persistence' | 'geo_tracking';
  title: string;
  description: string;
  legalNote: string;
  icon: React.ReactNode;
  risk: 'critical' | 'high' | 'medium';
};

const PERMISSIONS: Permission[] = [
  {
    key: 'system_lockdown',
    title: 'System Lockdown',
    description:
      'Grants administrative control to restrict power-off actions and prevent unauthorized access to system notification settings.',
    legalNote:
      'By enabling this, you authorize Eternal Secure to act as a device administrator. This cannot be overridden by standard user gestures.',
    icon: <Lock size={20} color={Colors.error} strokeWidth={1.5} />,
    risk: 'critical',
  },
  {
    key: 'background_persistence',
    title: 'Background Persistence',
    description:
      'Enables a foreground service that maintains active monitoring even when the device is idle, locked, or memory is constrained.',
    legalNote:
      'This service runs continuously and is designed to persist across device restarts. Battery optimization for this app will be disabled.',
    icon: <Radio size={20} color={Colors.warning} strokeWidth={1.5} />,
    risk: 'high',
  },
  {
    key: 'geo_tracking',
    title: 'Geo-Tracking',
    description:
      'Transmits precise GPS coordinates via encrypted channels every 2 minutes to designated emergency contacts when active.',
    legalNote:
      'Location data is encrypted in transit and shared solely with your designated emergency contacts. No third-party data sharing occurs.',
    icon: <MapPin size={20} color={Colors.blue[400]} strokeWidth={1.5} />,
    risk: 'medium',
  },
];

const RISK_COLORS = {
  critical: Colors.error,
  high: Colors.warning,
  medium: Colors.blue[400],
};

export default function ComplianceScreen() {
  const router = useRouter();
  const [toggles, setToggles] = useState({
    system_lockdown: false,
    background_persistence: false,
    geo_tracking: false,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const allAccepted = Object.values(toggles).every(Boolean);

  const handleToggle = (key: keyof typeof toggles, value: boolean) => {
    setToggles((prev) => ({ ...prev, [key]: value }));
  };

  const handleContinue = () => {
    router.push('/onboarding');
  };

  return (
    <LinearGradient
      colors={[Colors.navy[950], Colors.navy[900]]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[styles.inner, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <ShieldCheck size={28} color={Colors.blue[400]} strokeWidth={1.5} />
            </View>
            <Text style={styles.headerLabel}>Authorization Required</Text>
            <Text style={styles.title}>Compliance & Permissions</Text>
            <Text style={styles.subtitle}>
              Review and authorize the following system-level permissions. These are required for
              Eternal Secure to operate at full capacity.
            </Text>
          </View>

          {/* Permission cards */}
          <View style={styles.permissionsContainer}>
            {PERMISSIONS.map((perm, index) => (
              <PermissionCard
                key={perm.key}
                permission={perm}
                value={toggles[perm.key]}
                onToggle={(val) => handleToggle(perm.key, val)}
                index={index}
              />
            ))}
          </View>

          {/* Legal disclaimer */}
          <View style={styles.legalBox}>
            <CircleAlert size={14} color={Colors.text.muted} strokeWidth={1.5} />
            <Text style={styles.legalText}>
              By proceeding, you acknowledge that these permissions are necessary for the security
              protocol and comply with your organization's usage policy under Ty:sby LLC.
            </Text>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={[styles.ctaButton, !allAccepted && styles.ctaDisabled]}
            onPress={handleContinue}
            disabled={!allAccepted}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={
                allAccepted
                  ? [Colors.blue[600], Colors.blue[500]]
                  : [Colors.navy[600], Colors.navy[700]]
              }
              style={styles.ctaGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.ctaText, !allAccepted && styles.ctaTextDisabled]}>
                {allAccepted ? 'Authorize & Continue' : 'Enable All Permissions to Continue'}
              </Text>
              {allAccepted && <ChevronRight size={18} color="#fff" />}
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.stepIndicator}>Step 1 of 3</Text>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

function PermissionCard({
  permission,
  value,
  onToggle,
  index,
}: {
  permission: Permission;
  value: boolean;
  onToggle: (val: boolean) => void;
  index: number;
}) {
  const riskColor = RISK_COLORS[permission.risk];
  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = index * 120;
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  }, []);

  return (
    <Animated.View
      style={[
        styles.card,
        value && styles.cardActive,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        value && { borderColor: riskColor + '40' },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.cardIconWrap, { backgroundColor: riskColor + '15' }]}>
          {permission.icon}
        </View>
        <View style={styles.cardTitleGroup}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>{permission.title}</Text>
            <View style={[styles.riskTag, { backgroundColor: riskColor + '20' }]}>
              <Text style={[styles.riskText, { color: riskColor }]}>
                {permission.risk.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: Colors.navy[500], true: Colors.blue[600] + '80' }}
          thumbColor={value ? Colors.blue[400] : Colors.text.muted}
          ios_backgroundColor={Colors.navy[500]}
        />
      </View>

      <Text style={styles.cardDescription}>{permission.description}</Text>

      <View style={styles.legalNoteBox}>
        <Text style={styles.legalNoteText}>{permission.legalNote}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  inner: {
    paddingHorizontal: Spacing[2],
    paddingTop: 64,
  },
  header: {
    marginBottom: Spacing[3],
    gap: 8,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.navy[700],
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  headerLabel: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.xs,
    color: Colors.blue[400],
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size['2xl'],
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.sm,
    color: Colors.text.secondary,
    lineHeight: Typography.size.sm * 1.6,
  },
  permissionsContainer: {
    gap: 12,
    marginBottom: Spacing[2],
  },
  card: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.lg,
    padding: Spacing[2],
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  cardActive: {
    backgroundColor: Colors.navy[700],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleGroup: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.base,
    color: Colors.text.primary,
  },
  riskTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  riskText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 9,
    letterSpacing: 1,
  },
  cardDescription: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.sm,
    color: Colors.text.secondary,
    lineHeight: Typography.size.sm * 1.6,
  },
  legalNoteBox: {
    backgroundColor: Colors.navy[800],
    borderRadius: Radius.sm,
    padding: 10,
    borderLeftWidth: 2,
    borderLeftColor: Colors.border,
  },
  legalNoteText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    lineHeight: Typography.size.xs * 1.7,
  },
  legalBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: Colors.navy[800],
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: Spacing[2],
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  legalText: {
    flex: 1,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    lineHeight: Typography.size.xs * 1.7,
  },
  ctaButton: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    marginBottom: 16,
  },
  ctaDisabled: {
    opacity: 0.5,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  ctaText: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.base,
    color: Colors.text.primary,
    letterSpacing: 0.2,
  },
  ctaTextDisabled: {
    color: Colors.text.muted,
  },
  stepIndicator: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.disabled,
    textAlign: 'center',
    letterSpacing: 1,
  },
});
