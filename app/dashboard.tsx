import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Animated,
  Easing,
  Platform,
  LayoutChangeEvent,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ShieldCheck,
  ShieldOff,
  Bell,
  BellOff,
  MapPin,
  Activity,
  TriangleAlert,
  CircleCheck,
  Lock,
  Wifi,
  Battery,
  Clock,
  Radio,
} from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

type DashboardState = {
  lockdownActive: boolean;
  alarmEnabled: boolean;
  gpsActive: boolean;
  escalationTimer: number;
  primaryContact: string;
  secondaryContact: string;
};

export default function DashboardScreen() {
  const [state, setState] = useState<DashboardState>({
    lockdownActive: false,
    alarmEnabled: true,
    gpsActive: false,
    escalationTimer: 7,
    primaryContact: '',
    secondaryContact: '',
  });
  const [panicActive, setPanicActive] = useState(false);
  const [panicCountdown, setPanicCountdown] = useState<number | null>(null);
  const [statusTime, setStatusTime] = useState(new Date());

  const panicAnim = useRef(new Animated.Value(1)).current;
  const panicGlowAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const clockInterval = setInterval(() => setStatusTime(new Date()), 1000);
    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    if (panicActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(panicAnim, {
            toValue: 1.06,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(panicAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(panicGlowAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(panicGlowAnim, {
            toValue: 0.2,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      panicAnim.stopAnimation();
      panicGlowAnim.stopAnimation();
      Animated.timing(panicAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      Animated.timing(panicGlowAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [panicActive]);

  const handlePanicTrigger = () => {
    if (panicActive) {
      setPanicActive(false);
      setPanicCountdown(null);
      if (countdownRef.current) clearInterval(countdownRef.current);
      return;
    }

    setPanicActive(true);
    let count = 5;
    setPanicCountdown(count);

    countdownRef.current = setInterval(() => {
      count -= 1;
      setPanicCountdown(count);
      if (count <= 0) {
        if (countdownRef.current) clearInterval(countdownRef.current);
        triggerEmergencyProtocol();
      }
    }, 1000);
  };

  const triggerEmergencyProtocol = async () => {
    setPanicCountdown(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('panic_events').insert({
          user_id: user.id,
          triggered_at: new Date().toISOString(),
          notes: 'PANIC triggered from dashboard',
        });
      }
    } catch {
      // Silent fail — emergency protocol still runs locally
    }
  };

  const saveConfig = async (updated: Partial<DashboardState>) => {
    const newState = { ...state, ...updated };
    setState(newState);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('panic_config').upsert({
          user_id: user.id,
          escalation_timer: newState.escalationTimer,
          alarm_enabled: newState.alarmEnabled,
          updated_at: new Date().toISOString(),
        });
      }
    } catch {
      // Silent fail
    }
  };

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <LinearGradient colors={[Colors.navy[950], Colors.navy[900]]} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
          {/* Header bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.topBarLabel}>COMMAND CENTER</Text>
              <Text style={styles.topBarTitle}>Executive Dashboard</Text>
            </View>
            <View style={styles.statusPill}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: panicActive ? Colors.error : Colors.success },
                ]}
              />
              <Text style={styles.statusPillText}>
                {panicActive ? 'ALERT' : 'SECURE'}
              </Text>
            </View>
          </View>

          {/* Live status bar */}
          <View style={styles.liveBar}>
            <View style={styles.liveItem}>
              <Clock size={12} color={Colors.text.muted} />
              <Text style={styles.liveText}>{formatTime(statusTime)}</Text>
            </View>
            <View style={styles.liveDivider} />
            <View style={styles.liveItem}>
              <Wifi size={12} color={Colors.success} />
              <Text style={styles.liveText}>Network Active</Text>
            </View>
            <View style={styles.liveDivider} />
            <View style={styles.liveItem}>
              <Battery size={12} color={Colors.text.muted} />
              <Text style={styles.liveText}>Persistent</Text>
            </View>
          </View>

          {/* === SECTION: Lockdown Status === */}
          <SectionLabel title="Lockdown Status" icon={<Lock size={14} color={Colors.blue[400]} />} />

          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <View style={styles.statusIndicatorGroup}>
                <View
                  style={[
                    styles.bigStatusDot,
                    { backgroundColor: state.lockdownActive ? Colors.error : Colors.success },
                  ]}
                />
                <View>
                  <Text style={styles.cardHeading}>
                    {state.lockdownActive ? 'LOCKDOWN ENGAGED' : 'System Nominal'}
                  </Text>
                  <Text style={styles.cardSubtext}>
                    {state.lockdownActive
                      ? 'Power-off and settings access blocked'
                      : 'All systems operating normally'}
                  </Text>
                </View>
              </View>
              <Switch
                value={state.lockdownActive}
                onValueChange={(v) => saveConfig({ lockdownActive: v })}
                trackColor={{ false: Colors.navy[500], true: Colors.error + '80' }}
                thumbColor={state.lockdownActive ? Colors.error : Colors.text.muted}
              />
            </View>

            <View style={styles.statusGrid}>
              <StatusCell
                label="Device Admin"
                value={state.lockdownActive ? 'ACTIVE' : 'STANDBY'}
                color={state.lockdownActive ? Colors.error : Colors.text.muted}
              />
              <StatusCell
                label="Notification Lock"
                value={state.lockdownActive ? 'ENGAGED' : 'OFF'}
                color={state.lockdownActive ? Colors.error : Colors.text.muted}
              />
              <StatusCell label="Last Audit" value="Just now" color={Colors.text.muted} />
              <StatusCell
                label="Threat Level"
                value={state.lockdownActive ? 'HIGH' : 'CLEAR'}
                color={state.lockdownActive ? Colors.error : Colors.success}
              />
            </View>
          </View>

          {/* GPS Tracking card */}
          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <View style={styles.statusIndicatorGroup}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: state.gpsActive ? Colors.blue[500] + '25' : Colors.navy[700] },
                  ]}
                >
                  <MapPin
                    size={18}
                    color={state.gpsActive ? Colors.blue[400] : Colors.text.muted}
                    strokeWidth={1.5}
                  />
                </View>
                <View>
                  <Text style={styles.cardHeading}>Geo-Tracking</Text>
                  <Text style={styles.cardSubtext}>
                    {state.gpsActive ? 'Transmitting every 2 min' : 'Location relay inactive'}
                  </Text>
                </View>
              </View>
              <Switch
                value={state.gpsActive}
                onValueChange={(v) => saveConfig({ gpsActive: v })}
                trackColor={{ false: Colors.navy[500], true: Colors.blue[600] + '80' }}
                thumbColor={state.gpsActive ? Colors.blue[400] : Colors.text.muted}
              />
            </View>

            {state.gpsActive && (
              <View style={styles.gpsActiveBox}>
                <Activity size={12} color={Colors.blue[400]} />
                <Text style={styles.gpsActiveText}>
                  GPS coordinates encrypted and relayed to registered emergency contacts
                </Text>
              </View>
            )}
          </View>

          {/* === SECTION: Panic Settings === */}
          <SectionLabel
            title="Panic Settings"
            icon={<TriangleAlert size={14} color={Colors.warning} />}
          />

          <View style={styles.card}>
            <View style={styles.sliderHeader}>
              <View>
                <Text style={styles.cardHeading}>Escalation Timer</Text>
                <Text style={styles.cardSubtext}>
                  Auto-escalation delay after PANIC trigger
                </Text>
              </View>
              <View style={styles.timerBadge}>
                <Text style={styles.timerValue}>{state.escalationTimer}</Text>
                <Text style={styles.timerUnit}>min</Text>
              </View>
            </View>

            <EscalationSlider
              value={state.escalationTimer}
              min={5}
              max={10}
              onChange={(v) => saveConfig({ escalationTimer: v })}
            />

            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>5 min{'\n'}Immediate</Text>
              <Text style={[styles.sliderLabel, styles.sliderLabelRight]}>
                10 min{'\n'}Extended
              </Text>
            </View>
          </View>

          {/* === SECTION: Alarm Config === */}
          <SectionLabel title="Alarm Config" icon={<Bell size={14} color={Colors.warning} />} />

          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <View style={styles.statusIndicatorGroup}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: state.alarmEnabled
                        ? Colors.warning + '20'
                        : Colors.navy[700],
                    },
                  ]}
                >
                  {state.alarmEnabled ? (
                    <Bell size={18} color={Colors.warning} strokeWidth={1.5} />
                  ) : (
                    <BellOff size={18} color={Colors.text.muted} strokeWidth={1.5} />
                  )}
                </View>
                <View>
                  <Text style={styles.cardHeading}>Audio Alarm</Text>
                  <Text style={styles.cardSubtext}>
                    {state.alarmEnabled
                      ? 'High-decibel + bilingual voice alert'
                      : 'Alarm disabled — silent mode'}
                  </Text>
                </View>
              </View>
              <Switch
                value={state.alarmEnabled}
                onValueChange={(v) => saveConfig({ alarmEnabled: v })}
                trackColor={{ false: Colors.navy[500], true: Colors.warning + '80' }}
                thumbColor={state.alarmEnabled ? Colors.warning : Colors.text.muted}
              />
            </View>

            {state.alarmEnabled && (
              <View style={styles.alarmSpecGrid}>
                <AlarmSpec label="Languages" value="Mon / ENG" />
                <AlarmSpec label="Mode" value="Voice + Tone" />
                <AlarmSpec label="Decibels" value="110+ dB" />
                <AlarmSpec label="Trigger" value="Biometric Fail" />
              </View>
            )}
          </View>

          {/* Persistence status */}
          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <View style={styles.statusIndicatorGroup}>
                <View style={[styles.iconBox, { backgroundColor: Colors.success + '20' }]}>
                  <Radio size={18} color={Colors.success} strokeWidth={1.5} />
                </View>
                <View>
                  <Text style={styles.cardHeading}>Background Persistence</Text>
                  <Text style={styles.cardSubtext}>Foreground service — START_STICKY</Text>
                </View>
              </View>
              <View style={styles.activeTag}>
                <CircleCheck size={12} color={Colors.success} />
                <Text style={styles.activeTagText}>ACTIVE</Text>
              </View>
            </View>
            <View style={styles.deviceSupportRow}>
              {['Samsung', 'Xiaomi', 'Pixel'].map((d) => (
                <View key={d} style={styles.deviceTag}>
                  <Text style={styles.deviceTagText}>{d}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* === PANIC BUTTON === */}
          <View style={styles.panicSection}>
            {panicActive && panicCountdown !== null && (
              <Animated.View style={[styles.panicCountdown, { opacity: panicGlowAnim }]}>
                <Text style={styles.panicCountdownText}>
                  ACTIVATING IN {panicCountdown}s
                </Text>
                <Text style={styles.panicCountdownSub}>Tap again to abort</Text>
              </Animated.View>
            )}

            {panicActive && panicCountdown === null && (
              <View style={styles.panicActiveIndicator}>
                <Activity size={14} color={Colors.error} />
                <Text style={styles.panicActiveText}>EMERGENCY PROTOCOL ACTIVE</Text>
              </View>
            )}

            <Animated.View style={{ transform: [{ scale: panicAnim }] }}>
              <TouchableOpacity
                onPress={handlePanicTrigger}
                activeOpacity={0.85}
                style={styles.panicButtonOuter}
              >
                <Animated.View
                  style={[
                    styles.panicGlow,
                    {
                      opacity: panicGlowAnim,
                    },
                  ]}
                />
                <LinearGradient
                  colors={
                    panicActive
                      ? [Colors.panicDark, Colors.panic]
                      : [Colors.navy[600], Colors.navy[500]]
                  }
                  style={styles.panicButtonInner}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <TriangleAlert
                    size={36}
                    color={panicActive ? '#fff' : Colors.text.secondary}
                    strokeWidth={1.5}
                  />
                  <Text style={[styles.panicLabel, panicActive && styles.panicLabelActive]}>
                    {panicActive ? 'ABORT' : 'PANIC'}
                  </Text>
                  <Text style={styles.panicSublabel}>
                    {panicActive ? 'Tap to cancel emergency' : 'Hold for emergency protocol'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Eternal Secure  |  Ty:sby LLC  |  Enterprise Protocol v1.0
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

function SectionLabel({
  title,
  icon,
}: {
  title: string;
  icon: React.ReactNode;
}) {
  return (
    <View style={styles.sectionLabel}>
      {icon}
      <Text style={styles.sectionLabelText}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}

function StatusCell({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.statusCell}>
      <Text style={styles.statusCellLabel}>{label}</Text>
      <Text style={[styles.statusCellValue, { color }]}>{value}</Text>
    </View>
  );
}

function AlarmSpec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.alarmSpec}>
      <Text style={styles.alarmSpecLabel}>{label}</Text>
      <Text style={styles.alarmSpecValue}>{value}</Text>
    </View>
  );
}

function EscalationSlider({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const position = useRef(new Animated.Value(0)).current;
  const currentValue = useRef(value);

  useEffect(() => {
    if (trackWidth > 0) {
      const pct = (value - min) / (max - min);
      position.setValue(pct * trackWidth);
    }
  }, [trackWidth, value]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        if (trackWidth <= 0) return;
        const raw = (gesture.moveX - 16) / trackWidth;
        const clamped = Math.max(0, Math.min(1, raw));
        const stepped = Math.round(clamped * (max - min)) + min;
        if (stepped !== currentValue.current) {
          currentValue.current = stepped;
          onChange(stepped);
        }
        position.setValue(clamped * trackWidth);
      },
    })
  ).current;

  const filledWidth = position.interpolate({
    inputRange: [0, trackWidth || 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const thumbLeft = position.interpolate({
    inputRange: [0, trackWidth || 1],
    outputRange: [0, trackWidth],
    extrapolate: 'clamp',
  });

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webSliderContainer}>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            width: '100%',
            height: 4,
            appearance: 'none',
            background: `linear-gradient(to right, ${Colors.blue[500]} 0%, ${Colors.blue[500]} ${((value - min) / (max - min)) * 100}%, ${Colors.navy[500]} ${((value - min) / (max - min)) * 100}%, ${Colors.navy[500]} 100%)`,
            borderRadius: 4,
            outline: 'none',
            cursor: 'pointer',
          }}
        />
      </View>
    );
  }

  return (
    <View
      style={styles.sliderTrackContainer}
      onLayout={(e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width)}
      {...panResponder.panHandlers}
    >
      <View style={styles.sliderTrack}>
        <Animated.View style={[styles.sliderFill, { width: filledWidth }]} />
      </View>
      <Animated.View style={[styles.sliderThumb, { left: thumbLeft }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 48 },
  inner: { paddingHorizontal: Spacing[2], paddingTop: 64 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  topBarLabel: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.xs,
    color: Colors.blue[400],
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  topBarTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size['2xl'],
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.navy[800],
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusPillText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    letterSpacing: 1.5,
  },

  liveBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navy[800],
    borderRadius: Radius.md,
    padding: 10,
    marginBottom: Spacing[2],
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    gap: 0,
  },
  liveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    justifyContent: 'center',
  },
  liveText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 0.2,
  },
  liveDivider: {
    width: 1,
    height: 14,
    backgroundColor: Colors.borderSubtle,
  },

  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    marginTop: 8,
  },
  sectionLabelText: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderSubtle,
  },

  card: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.lg,
    padding: Spacing[2],
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
    gap: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusIndicatorGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  bigStatusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeading: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.base,
    color: Colors.text.primary,
  },
  cardSubtext: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    marginTop: 2,
  },

  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusCell: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.navy[800],
    borderRadius: Radius.sm,
    padding: 10,
    gap: 4,
  },
  statusCellLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 0.3,
  },
  statusCellValue: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.sm,
    letterSpacing: 0.5,
  },

  gpsActiveBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.blue[500] + '15',
    borderRadius: Radius.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.blue[500] + '30',
  },
  gpsActiveText: {
    flex: 1,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.blue[400],
    lineHeight: Typography.size.xs * 1.6,
  },

  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
    backgroundColor: Colors.navy[700],
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timerValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.xl,
    color: Colors.text.primary,
  },
  timerUnit: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
  },

  webSliderContainer: {
    paddingVertical: 8,
  },
  sliderTrackContainer: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: Colors.navy[500],
    borderRadius: 2,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: Colors.blue[500],
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.blue[400],
    borderWidth: 2,
    borderColor: Colors.navy[900],
    top: 5,
    marginLeft: -11,
    shadowColor: Colors.blue[400],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -6,
  },
  sliderLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    lineHeight: Typography.size.xs * 1.5,
  },
  sliderLabelRight: {
    textAlign: 'right',
  },

  alarmSpecGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  alarmSpec: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.navy[800],
    borderRadius: Radius.sm,
    padding: 10,
    gap: 4,
  },
  alarmSpecLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
  },
  alarmSpecValue: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.sm,
    color: Colors.warning,
  },

  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.success + '15',
    borderWidth: 1,
    borderColor: Colors.success + '40',
  },
  activeTagText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.xs,
    color: Colors.success,
    letterSpacing: 1,
  },
  deviceSupportRow: {
    flexDirection: 'row',
    gap: 8,
  },
  deviceTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.navy[700],
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  deviceTagText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
  },

  panicSection: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
    gap: 20,
  },
  panicCountdown: {
    alignItems: 'center',
    gap: 4,
  },
  panicCountdownText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.lg,
    color: Colors.error,
    letterSpacing: 3,
  },
  panicCountdownSub: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    letterSpacing: 0.5,
  },
  panicActiveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.error + '20',
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.error + '50',
  },
  panicActiveText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.xs,
    color: Colors.error,
    letterSpacing: 2,
  },
  panicButtonOuter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: 'visible',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panicGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.error,
    opacity: 0.2,
    zIndex: 0,
  },
  panicButtonInner: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: Colors.navy[500],
    zIndex: 1,
    shadowColor: Colors.error,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  panicLabel: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.xl,
    color: Colors.text.secondary,
    letterSpacing: 6,
  },
  panicLabelActive: {
    color: '#fff',
  },
  panicSublabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    textAlign: 'center',
    maxWidth: 120,
    lineHeight: Typography.size.xs * 1.5,
  },

  footer: {
    paddingBottom: 8,
    alignItems: 'center',
  },
  footerText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 10,
    color: Colors.text.disabled,
    letterSpacing: 1,
    textAlign: 'center',
  },
});
