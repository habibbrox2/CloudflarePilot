import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from './icon';
import { useTheme } from '@/hooks/use-theme';
import { Spacing, FontSize, Radius } from '@/constants/theme';
import { CURRENT_VERSION } from '@/services/version-check';
import { downloadAndInstallUpdate, hasPlayUpdate, startPlayUpdate } from '@/services/play-update';

const STORAGE_KEY = 'cf_update_dismissed';

const storage = {
  get: async (): Promise<string | null> => {
    if (Platform.OS === 'web') return localStorage.getItem(STORAGE_KEY);
    const SecureStore = require('expo-secure-store');
    return SecureStore.getItemAsync(STORAGE_KEY);
  },
  set: async (v: string): Promise<void> => {
    if (Platform.OS === 'web') { localStorage.setItem(STORAGE_KEY, v); return; }
    const SecureStore = require('expo-secure-store');
    return SecureStore.setItemAsync(STORAGE_KEY, v);
  },
};

export function UpdateBanner() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    (async () => {
      if (!(await hasPlayUpdate())) return;
      // don't nag again for a version the user already dismissed
      const dismissed = await storage.get();
      if (dismissed === CURRENT_VERSION) return;
      setAvailable(true);
    })();
  }, []);

  if (!available) return null;

  const dismiss = async () => {
    await storage.set(CURRENT_VERSION);
    setAvailable(false);
  };

  const update = async () => {
    setBusy(true);
    setNote('');
    setPercent(0);
    try {
      const result = await downloadAndInstallUpdate((received, total) => {
        if (total > 0) setPercent(Math.min(100, Math.round((received / total) * 100)));
      });
      // The installer runs outside the app; explain Play Protect before it appears.
      if (result === 'installer') setNote(t('update.play_protect_note'));
    } catch (e: any) {
      setNote(e?.message ? String(e.message).slice(0, 160) : t('update.download_failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.banner, { backgroundColor: colors.primary }]}>
      <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
        <Icon name="download" size={18} color="#FFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{t('update.title_play')}</Text>
        <Text style={styles.subtitle}>
          {busy ? t('update.downloading', { percent }) : t('update.subtitle_store')}
        </Text>
        {!!note && <Text style={styles.note}>{note}</Text>}
      </View>
      <TouchableOpacity onPress={update} disabled={busy} style={styles.actionBtn} activeOpacity={0.8}>
        {busy
          ? <ActivityIndicator size="small" color={colors.primary} />
          : <Text style={[styles.actionText, { color: colors.primary }]}>{t('update.update_now')}</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={dismiss} hitSlop={8} style={{ padding: 4 }}>
        <Icon name="close" size={18} color="rgba(255,255,255,0.7)" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    margin: Spacing.lg,
    marginBottom: 0,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFF',
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    marginTop: 1,
  },
  note: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    marginTop: 2,
  },
  actionBtn: {
    backgroundColor: '#FFF',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    minWidth: 64,
    alignItems: 'center',
  },
  actionText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
