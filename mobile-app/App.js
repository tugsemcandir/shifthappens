import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

function parseTimeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatMinutes(total) {
  const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
  const hours = String(Math.floor(normalized / 60)).padStart(2, '0');
  const minutes = String(normalized % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function analyzeShift({ baseline, actual, tolerance }) {
  const baselineMinutes = parseTimeToMinutes(baseline);
  const actualMinutes = parseTimeToMinutes(actual);
  let delta = actualMinutes - baselineMinutes;
  if (delta > 720) delta -= 1440;
  if (delta < -720) delta += 1440;

  const absDelta = Math.abs(delta);
  const insideTolerance = absDelta <= Number(tolerance);
  const confidence = Math.max(8, Math.round(100 - (absDelta / Math.max(Number(tolerance), 1)) * 38));
  const recalibrated = insideTolerance
    ? Math.round((baselineMinutes * 0.7) + (actualMinutes * 0.3))
    : baselineMinutes;

  return {
    delta,
    absDelta,
    insideTolerance,
    confidence,
    recalibratedBaseline: formatMinutes(recalibrated),
    label: insideTolerance ? 'SHIFT TRIGGERED' : 'ANOMALY DETECTED',
  };
}

const routineData = [
  { title: 'Morning Run', time: '07:15', status: 'Completed', color: '#65E4B6' },
  { title: 'Reading Session', time: '+42 min', status: 'Shifted', color: '#FFB25E' },
  { title: 'Focus Block', time: '10:40', status: 'Recalibrated', color: '#6372FF' },
];

const metricData = [
  { value: '90%', label: 'Accuracy' },
  { value: '93%', label: 'CPU saved' },
  { value: '0%', label: 'Cloud' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [actualTime, setActualTime] = useState('09:10');
  const [tolerance, setTolerance] = useState(90);

  const decision = useMemo(() => analyzeShift({ baseline: '08:00', actual: actualTime, tolerance }), [actualTime, tolerance]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />
      <View style={styles.shell}>
        <View style={styles.header}>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>sh</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Shift Happens</Text>
            <Text style={styles.headerSubtitle}>Edge-native Personal Twin</Text>
          </View>
          <View style={styles.localChip}><Text style={styles.localChipText}>LOCAL</Text></View>
        </View>

        <View style={styles.tabs}>
          {['Dashboard', 'Engine', 'Vision'].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </Pressable>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {activeTab === 'Dashboard' && <Dashboard decision={decision} />}
          {activeTab === 'Engine' && (
            <Engine actualTime={actualTime} setActualTime={setActualTime} tolerance={tolerance} setTolerance={setTolerance} decision={decision} />
          )}
          {activeTab === 'Vision' && <Vision />}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function Dashboard({ decision }) {
  return (
    <>
      <View style={styles.heroCard}>
        <View style={styles.orbOne} />
        <View style={styles.orbTwo} />
        <Text style={styles.eyebrow}>TODAY'S TWIN STATUS</Text>
        <Text style={styles.heroTitle}>Your routine adapted without breaking.</Text>
        <Text style={styles.heroCopy}>The probabilistic engine accepted the delay as a Shift and preserved your motivation streak.</Text>
        <View style={styles.confidenceRow}>
          <Text style={styles.confidenceNumber}>{decision.confidence}%</Text>
          <View>
            <Text style={styles.confidenceLabel}>Prediction confidence</Text>
            <Text style={styles.confidenceSmall}>New baseline: {decision.recalibratedBaseline}</Text>
          </View>
        </View>
      </View>

      <View style={styles.metricsRow}>
        {metricData.map((metric) => (
          <View style={styles.metricCard} key={metric.label}>
            <Text style={styles.metricValue}>{metric.value}</Text>
            <Text style={styles.metricLabel}>{metric.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Smart Timeline</Text>
      <View style={styles.timelineCard}>
        {routineData.map((item, index) => (
          <View style={styles.timelineRow} key={item.title}>
            <View style={[styles.timelineDot, { backgroundColor: item.color }]} />
            {index < routineData.length - 1 && <View style={styles.timelineLine} />}
            <View style={styles.timelineTextBlock}>
              <Text style={styles.timelineTitle}>{item.title}</Text>
              <Text style={styles.timelineMeta}>{item.status} · {item.time}</Text>
            </View>
            <View style={[styles.statusPill, { borderColor: item.color + '55' }]}>
              <Text style={[styles.statusText, { color: item.color }]}>{item.status}</Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

function Engine({ actualTime, setActualTime, tolerance, setTolerance, decision }) {
  const actualOptions = ['08:20', '09:10', '10:45'];
  const toleranceOptions = [45, 90, 120];
  return (
    <>
      <Text style={styles.sectionTitle}>Shift Protocol Demo</Text>
      <View style={styles.engineCard}>
        <Text style={styles.engineBadge}>BASELINE: 08:00</Text>
        <Text style={styles.engineTitle}>{decision.label}</Text>
        <Text style={styles.engineCopy}>
          {decision.insideTolerance
            ? 'The delay is inside the tolerance margin, so the system recalibrates locally and preserves the streak.'
            : 'The delay exceeds the tolerance margin, so the system marks the event as an anomaly.'}
        </Text>
        <View style={styles.engineStats}>
          <View><Text style={styles.statValue}>{decision.delta >= 0 ? '+' : ''}{decision.delta}</Text><Text style={styles.statLabel}>min delay</Text></View>
          <View><Text style={styles.statValue}>{decision.confidence}%</Text><Text style={styles.statLabel}>confidence</Text></View>
          <View><Text style={styles.statValue}>{decision.recalibratedBaseline}</Text><Text style={styles.statLabel}>new baseline</Text></View>
        </View>
      </View>

      <Text style={styles.controlLabel}>Actual routine time</Text>
      <View style={styles.optionRow}>
        {actualOptions.map((time) => (
          <Pressable key={time} onPress={() => setActualTime(time)} style={[styles.option, actualTime === time && styles.optionActive]}>
            <Text style={[styles.optionText, actualTime === time && styles.optionTextActive]}>{time}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.controlLabel}>Tolerance margin</Text>
      <View style={styles.optionRow}>
        {toleranceOptions.map((value) => (
          <Pressable key={value} onPress={() => setTolerance(value)} style={[styles.option, tolerance === value && styles.optionActive]}>
            <Text style={[styles.optionText, tolerance === value && styles.optionTextActive]}>{value} min</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.architectureCard}>
        <Text style={styles.sectionTitleSmall}>Local Architecture</Text>
        {['The Screen: user logs routines', 'The Brain: rule-based engine decides', 'The Safe: local database stores data'].map((item) => (
          <View key={item} style={styles.architectureRow}>
            <View style={styles.checkDot}><Text style={styles.checkText}>✓</Text></View>
            <Text style={styles.architectureText}>{item}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function Vision() {
  return (
    <>
      <Text style={styles.sectionTitle}>Future Vision</Text>
      <View style={styles.visionGrid}>
        <VisionCard icon="♡" title="Health Sync" copy="Connect wearable signals to adapt schedules during fatigue or stress." />
        <VisionCard icon="⌂" title="Smart Home" copy="Delay alarms or coffee machines when the user's routine shifts." />
        <VisionCard icon="⚡" title="Autonomous Helper" copy="Reduce manual input and proactively support the user's daily rhythm." />
      </View>
      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Created by Tuğsem Çandır</Text>
        <Text style={styles.aboutCopy}>Mechatronics Engineer · Bahçeşehir University</Text>
        <Text style={styles.aboutBody}>Shift Happens because life is busy, and the system should be ready for it.</Text>
      </View>
    </>
  );
}

function VisionCard({ icon, title, copy }) {
  return (
    <View style={styles.visionCard}>
      <Text style={styles.visionIcon}>{icon}</Text>
      <Text style={styles.visionTitle}>{title}</Text>
      <Text style={styles.visionCopy}>{copy}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F8FC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  shell: { flex: 1, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, paddingBottom: 14 },
  logoMark: { width: 48, height: 48, borderRadius: 17, backgroundColor: '#101827', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#65E4B6', fontWeight: '900', fontSize: 18 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#101827', letterSpacing: -0.7 },
  headerSubtitle: { fontSize: 12, color: '#647086', fontWeight: '700' },
  localChip: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999, backgroundColor: '#EAFBF5', borderWidth: 1, borderColor: '#B6F2DE' },
  localChipText: { color: '#14815F', fontSize: 11, fontWeight: '900' },
  tabs: { flexDirection: 'row', padding: 5, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6E9F2', marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 999 },
  activeTab: { backgroundColor: '#101827' },
  tabText: { color: '#647086', fontWeight: '800', fontSize: 13 },
  activeTabText: { color: '#FFFFFF' },
  content: { paddingBottom: 28 },
  heroCard: { overflow: 'hidden', borderRadius: 32, padding: 24, backgroundColor: '#101827', minHeight: 298, marginTop: 6 },
  orbOne: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: '#6372FF', opacity: 0.38, top: -70, right: -60 },
  orbTwo: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: '#65E4B6', opacity: 0.22, bottom: -95, left: -80 },
  eyebrow: { color: '#B8C0FF', fontWeight: '900', letterSpacing: 1, fontSize: 12, marginBottom: 14 },
  heroTitle: { color: '#FFFFFF', fontSize: 34, lineHeight: 38, fontWeight: '900', letterSpacing: -1.5, maxWidth: 310 },
  heroCopy: { color: '#C7D0E7', fontSize: 15, lineHeight: 23, fontWeight: '600', marginTop: 12, maxWidth: 315 },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 24, padding: 14, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)' },
  confidenceNumber: { color: '#65E4B6', fontWeight: '900', fontSize: 40, letterSpacing: -1.8 },
  confidenceLabel: { color: '#FFFFFF', fontWeight: '900' },
  confidenceSmall: { color: '#C7D0E7', fontWeight: '700', fontSize: 12, marginTop: 2 },
  metricsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  metricCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 22, padding: 15, borderWidth: 1, borderColor: '#E6E9F2' },
  metricValue: { fontSize: 25, fontWeight: '900', color: '#101827', letterSpacing: -1.2 },
  metricLabel: { color: '#647086', fontSize: 11, fontWeight: '800', marginTop: 4 },
  sectionTitle: { fontSize: 23, fontWeight: '900', color: '#101827', marginTop: 24, marginBottom: 12, letterSpacing: -0.8 },
  timelineCard: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 18, borderWidth: 1, borderColor: '#E6E9F2' },
  timelineRow: { flexDirection: 'row', alignItems: 'center', minHeight: 68, position: 'relative' },
  timelineDot: { width: 15, height: 15, borderRadius: 999, marginRight: 14, zIndex: 2 },
  timelineLine: { position: 'absolute', left: 7, top: 40, bottom: -28, width: 1, backgroundColor: '#E6E9F2' },
  timelineTextBlock: { flex: 1 },
  timelineTitle: { fontSize: 16, fontWeight: '900', color: '#101827' },
  timelineMeta: { color: '#647086', marginTop: 4, fontWeight: '700', fontSize: 12 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  statusText: { fontSize: 11, fontWeight: '900' },
  engineCard: { borderRadius: 32, padding: 24, backgroundColor: '#101827', overflow: 'hidden' },
  engineBadge: { alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(101,228,182,0.13)', color: '#65E4B6', fontWeight: '900', fontSize: 11, marginBottom: 16 },
  engineTitle: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: -1.1 },
  engineCopy: { color: '#C7D0E7', lineHeight: 23, fontWeight: '600', marginTop: 10 },
  engineStats: { flexDirection: 'row', gap: 10, marginTop: 20 },
  statValue: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', letterSpacing: -1 },
  statLabel: { color: '#9CA9C7', fontSize: 11, fontWeight: '800', marginTop: 2 },
  controlLabel: { color: '#101827', fontWeight: '900', marginTop: 20, marginBottom: 10 },
  optionRow: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, paddingVertical: 13, alignItems: 'center', borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6E9F2' },
  optionActive: { backgroundColor: '#6372FF', borderColor: '#6372FF' },
  optionText: { fontWeight: '900', color: '#647086' },
  optionTextActive: { color: '#FFFFFF' },
  architectureCard: { marginTop: 22, padding: 20, backgroundColor: '#FFFFFF', borderRadius: 28, borderWidth: 1, borderColor: '#E6E9F2' },
  sectionTitleSmall: { fontSize: 18, fontWeight: '900', color: '#101827', marginBottom: 14 },
  architectureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  checkDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#EAFBF5', alignItems: 'center', justifyContent: 'center' },
  checkText: { color: '#14815F', fontWeight: '900' },
  architectureText: { flex: 1, color: '#647086', fontWeight: '700' },
  visionGrid: { gap: 12 },
  visionCard: { padding: 20, backgroundColor: '#FFFFFF', borderRadius: 26, borderWidth: 1, borderColor: '#E6E9F2' },
  visionIcon: { fontSize: 34, color: '#6372FF' },
  visionTitle: { marginTop: 10, fontSize: 19, fontWeight: '900', color: '#101827' },
  visionCopy: { color: '#647086', marginTop: 7, lineHeight: 21, fontWeight: '650' },
  aboutCard: { marginTop: 18, padding: 24, borderRadius: 30, backgroundColor: '#101827' },
  aboutTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', letterSpacing: -0.7 },
  aboutCopy: { color: '#65E4B6', fontWeight: '800', marginTop: 6 },
  aboutBody: { color: '#C7D0E7', lineHeight: 23, marginTop: 14, fontWeight: '650' },
});
