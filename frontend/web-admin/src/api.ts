export interface LoginPayload {
  username: string;
  password: string;
}

export interface SubscriberPayload {
  full_name?: string;
  phone_number: string;
  display_email?: string;
  notes?: string;
}

export interface SubscriptionPayload {
  subscriber_id: number;
  start_date: string;
  end_date: string;
}

export interface Reminder {
  id: number;
  reminder_type: string;
  remind_at: string;
  is_read: boolean;
  subscription: {
    id: number;
    end_date: string;
    subscriber: {
      full_name?: string;
      phone_number: string;
      display_email?: string;
    };
  };
}

export interface Subscription {
  id: number;
  start_date: string;
  end_date: string;
  status: string;
  remaining: {
    days: number;
    hours: number;
    isExpired: boolean;
  };
  subscriber: {
    id: number;
    full_name?: string;
    phone_number: string;
    display_email?: string;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'خطأ في الاتصال بالسيرفر');
  }

  if (response.status === 204) {
    return {} as T;
  }

  return (await response.json()) as T;
}

export const api = {
  login: (payload: LoginPayload) =>
    request<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getSubscribers: (token: string) => request('/subscribers', {}, token),
  createSubscriber: (token: string, payload: SubscriberPayload) =>
    request('/subscribers', { method: 'POST', body: JSON.stringify(payload) }, token),
  getSubscriptions: (token: string) => request<Subscription[]>('/subscriptions', {}, token),
  createSubscription: (token: string, payload: SubscriptionPayload) =>
    request('/subscriptions', { method: 'POST', body: JSON.stringify(payload) }, token),
  getReminders: (token: string, unreadOnly?: boolean) =>
    request<Reminder[]>(`/reminders${unreadOnly ? '?unread=true' : ''}`, {}, token),
  markReminderRead: (token: string, reminderId: number) =>
    request(`/reminders/${reminderId}/read`, { method: 'PATCH' }, token)
};
