import { useEffect, useMemo, useState } from 'react';
import { api, Reminder, SubscriberPayload, Subscription, SubscriptionPayload } from './api';
import { LoginForm } from './components/LoginForm';
import { DashboardCards } from './components/DashboardCards';
import { SubscriberForm } from './components/SubscriberForm';
import { SubscriptionForm } from './components/SubscriptionForm';
import { SubscriptionsList } from './components/SubscriptionsList';
import { RemindersList } from './components/RemindersList';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | undefined>();
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'subscribers' | 'subscriptions' | 'reminders'>('dashboard');

  const fetchAll = async (authToken: string) => {
    const [subscribersData, subscriptionsData, remindersData] = await Promise.all([
      api.getSubscribers(authToken),
      api.getSubscriptions(authToken),
      api.getReminders(authToken)
    ]);
    setSubscribers(subscribersData);
    setSubscriptions(subscriptionsData);
    setReminders(remindersData);
  };

  useEffect(() => {
    const savedToken = sessionStorage.getItem('subscription-token');
    if (savedToken) {
      setToken(savedToken);
      fetchAll(savedToken);
    }
  }, []);

  const handleLogin = async (payload: { username: string; password: string }) => {
    setIsLoading(true);
    setLoginError(undefined);
    try {
      const response = await api.login(payload);
      setToken(response.access_token);
      sessionStorage.setItem('subscription-token', response.access_token);
      await fetchAll(response.access_token);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'فشل تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  const createSubscriber = async (payload: SubscriberPayload) => {
    if (!token) return;
    await api.createSubscriber(token, payload);
    await fetchAll(token);
  };

  const createSubscription = async (payload: SubscriptionPayload) => {
    if (!token) return;
    await api.createSubscription(token, payload);
    await fetchAll(token);
  };

  const markReminderRead = async (reminderId: number) => {
    if (!token) return;
    await api.markReminderRead(token, reminderId);
    await fetchAll(token);
  };

  const expiringSoon = useMemo(() => subscriptions.filter((sub) => !sub.remaining.isExpired && sub.remaining.days <= 7).length, [subscriptions]);

  if (!token) {
    return (
      <div className="app-container">
        <div className="card">
          <LoginForm onSubmit={handleLogin} isLoading={isLoading} error={loginError} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="card" style={{ width: 'min(1200px, 100%)' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h1>لوحة إدارة الاشتراكات</h1>
            <p style={{ margin: 0, color: '#475569' }}>مرحبًا بك، يمكنك إدارة النظام بالكامل من هنا.</p>
          </div>
          <button onClick={() => setToken(null)} style={{ background: '#ef4444' }}>
            تسجيل الخروج
          </button>
        </header>
        <nav style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {[
            { key: 'dashboard', label: 'الملخص' },
            { key: 'subscribers', label: 'المشتركون' },
            { key: 'subscriptions', label: 'الاشتراكات' },
            { key: 'reminders', label: 'التنبيهات' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              style={{
                background: activeTab === tab.key ? '#0f172a' : '#e2e8f0',
                color: activeTab === tab.key ? '#fff' : '#0f172a'
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'dashboard' && (
          <section>
            <DashboardCards
              totalSubscribers={subscribers.length}
              activeSubscriptions={subscriptions.filter((sub) => sub.status === 'ACTIVE').length}
              expiringSoon={expiringSoon}
              unreadReminders={reminders.filter((reminder) => !reminder.is_read).length}
            />
          </section>
        )}

        {activeTab === 'subscribers' && (
          <section className="section">
            <h2>إضافة مشترك جديد</h2>
            <SubscriberForm onSubmit={createSubscriber} />
            <h3>قائمة المشتركين</h3>
            <div className="list">
              {subscribers.map((subscriber) => (
                <article key={subscriber.id} className="list-item">
                  <strong>{subscriber.full_name || 'بدون اسم'}</strong>
                  <p style={{ margin: '0.25rem 0' }}>{subscriber.phone_number}</p>
                  <small>{subscriber.display_email || 'بدون بريد'}</small>
                </article>
              ))}
              {subscribers.length === 0 && <p>لا يوجد مشتركون حتى الآن.</p>}
            </div>
          </section>
        )}

        {activeTab === 'subscriptions' && (
          <section className="section">
            <h2>اشتراك جديد</h2>
            <SubscriptionForm
              subscriberOptions={subscribers.map((subscriber) => ({
                id: subscriber.id,
                label: `${subscriber.full_name || subscriber.phone_number} (${subscriber.phone_number})`
              }))}
              onSubmit={createSubscription}
            />
            <h3>قائمة الاشتراكات</h3>
            <SubscriptionsList subscriptions={subscriptions} />
          </section>
        )}

        {activeTab === 'reminders' && (
          <section className="section">
            <h2>التذكيرات</h2>
            <RemindersList reminders={reminders} onMarkRead={markReminderRead} />
          </section>
        )}
      </div>
    </div>
  );
}
