import { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Alert, TouchableOpacity, DevSettings } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/auth';
import { useThemeContext, ThemeMode } from '@/contexts/theme';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MenuItem } from '@/components/ui/menu-item';
import { promptReport } from '@/components/ui/error-report';
import { SectionHeader } from '@/components/ui/section-header';
import { Badge } from '@/components/ui/badge';
import { ChipRow, Group, ListRow, ToggleRow, ValueRow } from '@/components/ui/kit';
import { Sheet } from '@/components/ui/sheet';
import { Spacing, FontSize, Radius } from '@/constants/theme';
import * as appLock from '@/services/app-lock';
import { DiceBearAvatar } from '@/components/ui/dicebear-avatar';
import { openReview } from '@/services/review-prompt';
import { startPlayUpdate } from '@/services/play-update';
import { useAiQuota } from '@/services/ai-subscription';
import { AI_CONFIGURED } from '@/services/ai';
import { isAnalyticsEnabled, setAnalyticsEnabled } from '@/services/analytics';
import i18n, { setLanguage } from '@/i18n';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: 'EN' },
  { code: 'id', name: 'Bahasa Indonesia', flag: 'ID' },
  { code: 'es', name: 'EspaÃ±ol', flag: 'ES' },
  { code: 'pt', name: 'PortuguÃªs (Brasil)', flag: 'PT' },
  { code: 'de', name: 'Deutsch', flag: 'DE' },
  { code: 'fr', name: 'FranÃ§ais', flag: 'FR' },
  { code: 'ru', name: 'Ð ÑƒÑÑÐºÐ¸Ð¹', flag: 'RU' },
  { code: 'ja', name: 'æ—¥æœ¬èªž', flag: 'JA' },
  { code: 'ko', name: 'í•œêµ­ì–´', flag: 'KO' },
  { code: 'zh', name: 'ä¸­æ–‡ï¼ˆç®€ä½“ï¼‰', flag: 'ZH' },
  { code: 'tr', name: 'TÃ¼rkÃ§e', flag: 'TR' },
  { code: 'vi', name: 'Tiáº¿ng Viá»‡t', flag: 'VI' },
];

const THEME_OPTIONS: { mode: ThemeMode; labelKey: string }[] = [
  { mode: 'light', labelKey: 'settings.theme_light' },
  { mode: 'dark', labelKey: 'settings.theme_dark' },
  { mode: 'system', labelKey: 'settings.theme_system' },
];

export default function SettingsScreen() {
  const { t } = useTranslation();

  const [demoMode, setDemoModeState] = useState(false);
  useEffect(() => {
    if (__DEV__) require('@/services/demo').loadDemoMode().then(setDemoModeState);
  }, []);
  const toggleDemo = async (value: boolean) => {
    setDemoModeState(value);
    await require('@/services/demo').setDemoMode(value);
    // Every screen holds data from the other mode, so start the app over.
    DevSettings.reload();
  };
  const { colors } = useTheme();
  const { mode: themeMode, setMode: setThemeMode } = useThemeContext();
  const { user, authConfig, logout, accounts, accountId, switchAccount, profiles } = useAuth();

  const currentLang = i18n.language;
  const [langOpen, setLangOpen] = useState(false);
  const [showSensitive, setShowSensitive] = useState(false);
  const [lockSummary, setLockSummary] = useState<appLock.LockMethod | 'biometric' | null>(null);
  const { quota: aiQuota } = useAiQuota();
  const [analyticsOn, setAnalyticsOn] = useState(true);

  useEffect(() => {
    isAnalyticsEnabled().then(setAnalyticsOn).catch(() => {});
  }, []);

  const toggleAnalytics = async (value: boolean) => {
    setAnalyticsOn(value);
    await setAnalyticsEnabled(value);
  };

  // Re-read on focus: the Security screen changes it.
  useFocusEffect(useCallback(() => {
    appLock.getLockSettings().then((s) => setLockSummary(s.method !== 'none' ? s.method : s.biometric ? 'biometric' : 'none')).catch(() => {});
  }, []));

  const dots = 'â€¢â€¢â€¢â€¢';
  const maskEmail = (email: string) => {
    const [local, domain] = email.split('@');
    if (!domain) return dots + dots;
    return local.slice(0, 2) + dots + '@' + domain;
  };

  const maskId = (id: string) => {
    if (id.length <= 8) return dots + dots;
    return id.slice(0, 4) + dots + id.slice(-4);
  };

  const switchLanguage = (code: string) => {
    setLanguage(code);
    setLangOpen(false);
  };

  const handleLogout = () => {
    Alert.alert(
      t('settings.logout'),
      t('settings.logout_confirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.logout'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Who is signed in */}
      <Card style={styles.accountCard}>
        <DiceBearAvatar seed={user?.email || user?.username || 'cloudflarepilot'} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.accountName, { color: colors.text }]} numberOfLines={1}>
            {user?.first_name ? `${user.first_name} ${user.last_name ?? ''}`.trim() : (user?.email?.split('@')[0] ?? 'Admin')}
          </Text>
          <Text style={[styles.accountEmail, { color: colors.textSecondary }]} numberOfLines={1}>
            {showSensitive ? user?.email : maskEmail(user?.email ?? '')}
          </Text>
        </View>
        <Badge
          label={authConfig?.method === 'oauth' ? 'OAUTH' : authConfig?.method === 'token' ? 'TOKEN' : 'KEY'}
          variant="default"
        />
      </Card>

      {/* AI usage, shown only when a backend is configured. */}
      {AI_CONFIGURED && aiQuota ? (
        <Group style={styles.planCard}>
          <ListRow
            icon="sparkles"
            title={t('ai_plan.title')}
            subtitle={t('ai_plan.usage', { used: aiQuota.used, limit: aiQuota.limit })}
          />
        </Group>
      ) : null}

      {/* Stored Cloudflare logins */}
      <SectionHeader title={t('settings.accounts_section')} />
      <Group>
        <ListRow
          icon="users"
          title={t('settings.manage_accounts')}
          subtitle={t('settings.manage_accounts_sub', { count: profiles.length })}
          onPress={() => router.push('/accounts' as any)}
        />
      </Group>

      {/* Sub-accounts visible to the active login */}
      {accounts.length > 1 && (
        <>
          <SectionHeader title={t('settings.switch_account')} />
          <Group>
            {accounts.map((acc) => (
              <ListRow
                key={acc.id}
                icon="user"
                title={acc.name.includes('@') ? maskEmail(acc.name) : acc.name}
                subtitle={acc.id.slice(0, 4) + 'â€¢â€¢â€¢â€¢'}
                mono
                onPress={() => switchAccount(acc.id)}
                trailing={
                  acc.id === accountId ? (
                    <Icon name="check-circle" size={20} color={colors.success} />
                  ) : undefined
                }
              />
            ))}
          </Group>
        </>
      )}

      {/* Theme */}
      <SectionHeader title={t('settings.appearance')} />
      <ChipRow
        wrap
        options={THEME_OPTIONS.map((opt) => ({ value: opt.mode, label: t(opt.labelKey) }))}
        value={themeMode}
        onChange={setThemeMode}
      />

      {/* Language */}
      <SectionHeader title={t('settings.language')} />
      <Group>
        <ListRow
          icon="languages"
          title={LANGUAGES.find((l) => l.code === currentLang)?.name ?? 'English'}
          onPress={() => setLangOpen(!langOpen)}
        />
      </Group>

      {/* Products */}
      <SectionHeader title={t('products.title')} />
      <Group>
        <ListRow
          icon="grid"
          title={t('products.all')}
          subtitle={t('products.all_sub')}
          onPress={() => router.push('/products' as any)}
        />
      </Group>

      {/* Security */}
      <SectionHeader title={t('settings.security')} />
      <Group>
        <ListRow
          icon="widgets"
          title={t('shortcuts.title')}
          subtitle={t('shortcuts.settings_sub')}
          onPress={() => router.push('/shortcuts' as any)}
        />
        <ListRow
          icon="enhanced-encryption"
          title={t('security.title')}
          subtitle={lockSummary ? t(`security.summary_${lockSummary}`) : undefined}
          onPress={() => router.push('/security' as any)}
        />
        <ListRow
          icon="clock"
          title={t('history.title')}
          subtitle={t('history.settings_sub')}
          onPress={() => router.push('/history' as any)}
        />
        <ToggleRow
          icon="pageview"
          title={t('settings.share_usage')}
          subtitle={t('settings.share_usage_sub')}
          value={analyticsOn}
          onValueChange={toggleAnalytics}
        />
      </Group>

      {/* Monitoring */}
      <SectionHeader title={t('settings.monitoring_section')} />
      <Group>
        <ListRow
          icon="activity"
          title={t('settings.monitoring')}
          subtitle={t('settings.monitoring_sub')}
          onPress={() => router.push('/monitoring' as any)}
        />
      </Group>

      {/* Account Info */}
      <SectionHeader
        title={t('settings.account_info')}
        action={
          <TouchableOpacity onPress={() => setShowSensitive(!showSensitive)} hitSlop={10} accessibilityRole="button">
            <Icon name={showSensitive ? 'pageview' : 'lock-outline'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        }
      />
      <Group>
        <ValueRow
          label={t('settings.email')}
          value={showSensitive ? (user?.email ?? '-') : maskEmail(user?.email ?? '-')}
        />
        <ValueRow
          label={t('settings.username')}
          value={showSensitive ? (user?.username ?? '-') : maskId(user?.username ?? '-')}
        />
        <ValueRow
          label={t('settings.auth_method')}
          value={authConfig?.method === 'oauth' ? 'Cloudflare OAuth' : authConfig?.method === 'token' ? 'API Token (Bearer)' : 'Global API Key'}
        />
      </Group>

      {/* API Info */}
      <SectionHeader title={t('settings.api_info')} />
      <Group>
        <ValueRow label={t('settings.rate_limit')} value="1,200 req / 5 min" />
        <ValueRow label={t('settings.api_version')} value="v4" />
      </Group>

      {/* About */}
      <SectionHeader title={t('settings.about_section')} />
      <Group>
        <ListRow
          icon="info"
          title={t('settings.about_app')}
          subtitle={t('settings.about_app_sub')}
          onPress={() => router.push('/about')}
        />
        <ListRow
          icon="clock"
          title={t('settings.changelog')}
          subtitle={t('settings.changelog_sub')}
          onPress={() => router.push('/changelog')}
        />
        <ListRow
          icon="download"
          title={t('settings.check_updates')}
          subtitle={t('settings.check_updates_sub')}
          onPress={() => startPlayUpdate()}
        />
        <ListRow
          icon="mail"
          title={t('report.menu_title')}
          subtitle={t('report.menu_sub')}
          onPress={() => promptReport(t)}
        />
        <ListRow
          icon="star"
          title={t('settings.rate_us')}
          subtitle={t('settings.rate_us_sub')}
          onPress={() => openReview()}
        />
      </Group>

      {/* Development builds only: sample data for screenshots. Not translated on purpose. */}
      {__DEV__ && (
        <>
          <SectionHeader title="Developer" />
          <Group>
            <ToggleRow
              icon="developer-mode"
              title="Demo data"
              subtitle="Show sample zones instead of the real account"
              value={demoMode}
              onValueChange={toggleDemo}
            />
          </Group>
        </>
      )}

      {/* Sign out */}
      <Group style={{ marginTop: Spacing.xl }}>
        <MenuItem
          icon="logout"
          title={t('settings.logout')}
          onPress={handleLogout}
          danger
          trailing={null}
        />
      </Group>

      <Text style={[styles.version, { color: colors.textTertiary }]}>
        CloudflarePilot v{require('@/services/version-check').CURRENT_VERSION}
      </Text>

      {/* Language picker */}
      <Sheet visible={langOpen} onClose={() => setLangOpen(false)} title={t('settings.language')}>
        <Group>
          {LANGUAGES.map((lang) => {
            const isSelected = currentLang === lang.code;
            return (
              <ListRow
                key={lang.code}
                title={lang.name}
                leading={
                  <View style={[styles.langCode, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text style={[styles.langCodeText, { color: colors.text }]}>{lang.flag}</Text>
                  </View>
                }
                onPress={() => switchLanguage(lang.code)}
                chevron={false}
                trailing={isSelected ? <Icon name="check-circle" size={20} color={colors.primary} /> : undefined}
              />
            );
          })}
        </Group>
      </Sheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  accountCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  accountName: { fontSize: FontSize.lg, fontWeight: '500' },
  accountEmail: { fontSize: FontSize.sm, marginTop: 2 },

  planCard: { marginTop: Spacing.sm },
  plan: { gap: Spacing.md },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  planTitle: { flex: 1, fontSize: FontSize.md, fontWeight: '500', lineHeight: 20 },
  planActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  planLinkWrap: { minHeight: 34, justifyContent: 'center' },
  planLink: { fontSize: FontSize.sm, textDecorationLine: 'underline' },
  planUsage: { flex: 1, fontSize: FontSize.xs, lineHeight: 15 },

  langCode: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langCodeText: { fontSize: FontSize.xs, fontWeight: '600', letterSpacing: 0.3 },

  version: { textAlign: 'center', fontSize: FontSize.xs, marginTop: Spacing.xxl },
});
