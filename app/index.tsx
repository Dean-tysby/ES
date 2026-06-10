import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Fingerprint, Shield, ChevronRight } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const [authState, setAuthState] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleBiometric = async () => {
    if (authState === 'scanning') return;
    setAuthState('scanning');
    startPulse();

    if (Platform.OS !== 'web') {
      try {
        const LocalAuth = await import('expo-local-authentication');
        const hasHardware = await LocalAuth.hasHardwareAsync();
        const isEnrolled = await LocalAuth.isEnrolledAsync();

        if (!hasHardware || !isEnrolled) {
          proceedWithSimulation();
          return;
        }

        const result = await LocalAuth.authenticateAsync({
          promptMessage: 'Verify your identity — Eternal Secure',
          fallbackLabel: 'Use Passcode',
          cancelLabel: 'Cancel',
        });

        if (result.success) {
          handleSuccess();
        } else {
          handleFailed();
        }
      } catch {
        proceedWithSimulation();
      }
    } else {
      proceedWithSimulation();
    }
  };

  const proceedWithSimulation = () => {
    setTimeout(() => {
      handleSuccess();
    }, 1800);
  };

  const handleSuccess = () => {
    pulseAnim.stopAnimation();
    setAuthState('success');
    setTimeout(() => {
      router.push('/compliance');
    }, 700);
  };

  const handleFailed = () => {
    pulseAnim.stopAnimation();
    Animated.timing(pulseAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setAuthState('failed');
    setTimeout(() => setAuthState('idle'), 2500);
  };

  const getBiometricColor = () => {
    if (authState === 'success') return Colors.success;
    if (authState === 'failed') return Colors.error;
    if (authState === 'scanning') return Colors.blue[400];
    return Colors.text.secondary;
  };

  const getBiometricLabel = () => {
    if (authState === 'scanning') return 'Verifying identity...';
    if (authState === 'success') return 'Identity confirmed';
    if (authState === 'failed') return 'Verification failed — try again';
    return 'Touch to verify identity';
  };

  return (
    <LinearGradient
      colors={[Colors.navy[950], Colors.navy[900], Colors.navy[800]]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Subtle grid overlay */}
      <View style={styles.gridOverlay} pointerEvents="none" />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Brand identity */}
        <View style={styles.brandSection}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={[Colors.navy[700], Colors.navy[800]]}
              style={styles.logoGradient}
            >
              <Text style={styles.logoLetterT}>T</Text>
              <View style={styles.logoKArm}>
                <Text style={styles.logoLetterK}>:</Text>
              </View>
              <View style={styles.logoAccentDot} />
            </LinearGradient>
          </View>

          <View style={styles.companyBadge}>
            <View style={styles.badgeDot} />
            <Text style={styles.companyName}>Ty:sby LLC</Text>
          </View>
        </View>

        {/* Hero text */}
        <View style={styles.heroSection}>
          <Text style={styles.headline}>Eternal</Text>
          <Text style={styles.headlineAccent}>Secure</Text>
          <Text style={styles.tagline}>
            Enterprise-grade protection, engineered for absolute confidence.
          </Text>
        </View>

        {/* Trust indicators */}
        <View style={styles.trustRow}>
          {[
            { label: 'End-to-End Encrypted' },
            { label: 'Military-Grade' },
            { label: 'Zero-Trust Protocol' },
          ].map((item, i) => (
            <View key={i} style={styles.trustBadge}>
              <Shield size={10} color={Colors.blue[400]} />
              <Text style={styles.trustText}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Biometric section */}
        <View style={styles.biometricSection}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={handleBiometric}
              style={[
                styles.biometricButton,
                authState === 'success' && styles.biometricSuccess,
                authState === 'failed' && styles.biometricFailed,
              ]}
              activeOpacity={0.8}
              disabled={authState === 'scanning' || authState === 'success'}
            >
              <LinearGradient
                colors={
                  authState === 'success'
                    ? ['#0D3D2E', '#0A2B20']
                    : authState === 'failed'
                    ? ['#3D0D0D', '#2B0A0A']
                    : [Colors.navy[600], Colors.navy[700]]
                }
                style={styles.biometricGradient}
              >
                <Fingerprint
                  size={44}
                  color={getBiometricColor()}
                  strokeWidth={1.5}
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <Text style={[styles.biometricLabel, { color: getBiometricColor() }]}>
            {getBiometricLabel()}
          </Text>

          <View style={styles.biometricIndicator}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.indicator,
                  authState === 'scanning' && { backgroundColor: Colors.blue[400] },
                  authState === 'success' && { backgroundColor: Colors.success },
                  authState === 'failed' && { backgroundColor: Colors.error },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Skip / demo link */}
        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => router.push('/compliance')}
          activeOpacity={0.6}
        >
          <Text style={styles.skipText}>Continue without biometrics</Text>
          <ChevronRight size={14} color={Colors.text.muted} />
        </TouchableOpacity>
      </Animated.View>

      {/* Bottom version bar */}
      <View style={styles.versionBar}>
        <Text style={styles.versionText}>ETERNAL SECURE v1.0  |  CLASSIFIED</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.04,
    backgroundImage:
      Platform.OS === 'web'
        ? 'repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(255,255,255,0.5) 39px, rgba(255,255,255,0.5) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.5) 39px, rgba(255,255,255,0.5) 40px)'
        : undefined,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing[2],
    paddingTop: 72,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 32,
  },
  brandSection: {
    alignItems: 'center',
    gap: 16,
  },
  logoContainer: {
    width: 96,
    height: 96,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.navy[400],
    shadowColor: Colors.blue[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  logoGradient: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoLetterT: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 42,
    color: Colors.text.primary,
    lineHeight: 50,
  },
  logoKArm: {
    position: 'absolute',
    bottom: 14,
    right: 22,
  },
  logoLetterK: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 22,
    color: Colors.blue[400],
  },
  logoAccentDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.blue[400],
    bottom: 16,
    right: 14,
  },
  companyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.navy[800],
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.blue[400],
  },
  companyName: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.sm,
    color: Colors.text.secondary,
    letterSpacing: 1.2,
  },
  heroSection: {
    alignItems: 'center',
    gap: 8,
  },
  headline: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size['4xl'],
    color: Colors.text.primary,
    letterSpacing: -1,
    lineHeight: Typography.size['4xl'] * 1.1,
  },
  headlineAccent: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size['4xl'],
    color: Colors.blue[400],
    letterSpacing: -1,
    lineHeight: Typography.size['4xl'] * 1.1,
    marginTop: -8,
  },
  tagline: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.sm,
    color: Colors.text.muted,
    textAlign: 'center',
    lineHeight: Typography.size.sm * 1.6,
    maxWidth: 260,
    marginTop: 12,
  },
  trustRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.navy[700],
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  trustText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 0.3,
  },
  biometricSection: {
    alignItems: 'center',
    gap: 20,
  },
  biometricButton: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1.5,
    borderColor: Colors.border,
    overflow: 'hidden',
    shadowColor: Colors.blue[500],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  biometricSuccess: {
    borderColor: Colors.success,
    shadowColor: Colors.success,
  },
  biometricFailed: {
    borderColor: Colors.error,
    shadowColor: Colors.error,
  },
  biometricGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.size.sm,
    letterSpacing: 0.3,
  },
  biometricIndicator: {
    flexDirection: 'row',
    gap: 6,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.navy[500],
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 0.2,
  },
  versionBar: {
    paddingBottom: 20,
    paddingTop: 8,
    alignItems: 'center',
  },
  versionText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 10,
    color: Colors.text.disabled,
    letterSpacing: 2,
  },
});
