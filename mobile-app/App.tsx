import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

interface LoginPayload {
  username: string;
  password: string;
}

interface Subscription {
  id: number;
  end_date: string;
  status: string;
  remaining: {
    days: number;
    hours: number;
    isExpired: boolean;
  };
  subscriber: {
    full_name?: string;
    phone_number: string;
    display_email?: string;
  };
}

interface Reminder {
  id: number;
  reminder_type: string;
  subscription: Subscription;
  is_read: boolean;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://10.0.2.2:8000';

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'خطأ في الطلب');
  }

  return (await response.json()) as T;
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [form, setForm] = useState<LoginPayload>({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  const fetchData = useCallback(async (authToken: string) => {
    const [subs, rems] = await Promise.all([
      request<Subscription[]>('/subscriptions', {}, authToken),
      request<Reminder[]>('/reminders?unread=true', {}, authToken)
    ]);
    setSubscriptions(subs);
    setReminders(rems);
  }, []);

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      const response = await request<{ access_token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setToken(response.access_token);
      await fetchData(response.access_token);
    } catch (error) {
      Alert.alert('فشل تسجيل الدخول', error instanceof Error ? error.message : 'حاول مرة أخرى');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData(token);
    }
  }, [token, fetchData]);

  const expiringSoon = useMemo(
    () => subscriptions.filter((subscription) => !subscription.remaining.isExpired && subscription.remaining.days <= 7).length,
    [subscriptions]
  );

  if (!token) {
    return (
      <SafeAreaView style={styles.centered}>
        <View style={styles.card}>
          <Text style={styles.title}>دخول المدير</Text>
          <TextInput
            placeholder="اسم المستخدم"
            style={styles.input}
            value={form.username}
            autoCapitalize="none"
            onChangeText={(text) => setForm((prev) => ({ ...prev, username: text }))}
          />
          <TextInput
            placeholder="كلمة المرور"
            style={styles.input}
            value={form.password}
            secureTextEntry
            onChangeText={(text) => setForm((prev) => ({ ...prev, password: text }))}
          />
          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={isLoading}>
            <Text style={styles.buttonText}>{isLoading ? 'جارٍ تسجيل الدخول...' : 'دخول'}</Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>لوحة المحمول</Text>
      <Text style={styles.subtitle}>متابعة سريعة للاشتراكات والتنبيهات</Text>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>اشتراكات فعّالة</Text>
          <Text style={styles.statValue}>{subscriptions.filter((sub) => sub.status === 'ACTIVE').length}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>تنتهي قريبًا</Text>
          <Text style={styles.statValue}>{expiringSoon}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>التنبيهات العاجلة</Text>
      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.listTitle}>{item.subscription.subscriber.full_name || 'بدون اسم'}</Text>
            <Text style={styles.listSubtitle}>{item.reminder_type}</Text>
            <Text style={styles.listMeta}>ينتهي في {new Date(item.subscription.end_date).toLocaleString()}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد تذكيرات جديدة.</Text>}
      />

      <Text style={styles.sectionTitle}>الاشتراكات الحالية</Text>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.listTitle}>{item.subscriber.full_name || 'بدون اسم'}</Text>
            <Text style={styles.listSubtitle}>{item.subscriber.phone_number}</Text>
            <Text style={styles.listMeta}>
              {item.remaining.isExpired ? 'انتهى الاشتراك' : `متبقي ${item.remaining.days} يوم / ${item.remaining.hours} ساعة`}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد اشتراكات بعد.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: '#f4f6fb'
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f6fb'
  },
  card: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    elevation: 4,
    gap: 12
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827'
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 8
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    padding: 12
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600'
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12
  },
  statBox: {
    flex: 1,
    backgroundColor: '#e0e7ff',
    borderRadius: 16,
    padding: 16
  },
  statLabel: {
    color: '#4338ca'
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e1b4b'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16
  },
  listItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600'
  },
  listSubtitle: {
    color: '#475569',
    marginTop: 4
  },
  listMeta: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b'
  },
  empty: {
    textAlign: 'center',
    color: '#94a3b8',
    marginVertical: 10
  }
});
