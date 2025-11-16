import { FormEvent, useMemo, useState } from 'react';
import { SubscriptionPayload } from '../api';

interface Props {
  subscriberOptions: { id: number; label: string }[];
  onSubmit: (payload: SubscriptionPayload) => Promise<void>;
}

export function SubscriptionForm({ subscriberOptions, onSubmit }: Props) {
  const [form, setForm] = useState<SubscriptionPayload>({ subscriber_id: 0, start_date: '', end_date: '' });
  const [status, setStatus] = useState<string | null>(null);

  const disabled = useMemo(() => !form.subscriber_id || !form.start_date || !form.end_date, [form]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
    setStatus('تم إنشاء الاشتراك');
    setForm({ subscriber_id: 0, start_date: '', end_date: '' });
    setTimeout(() => setStatus(null), 2500);
  };

  return (
    <form className="form-grid grid-2" onSubmit={handleSubmit}>
      <label>
        اختر المشترك *
        <select
          value={form.subscriber_id}
          onChange={(event) => setForm((prev) => ({ ...prev, subscriber_id: Number(event.target.value) }))}
          required
        >
          <option value="">اختر مشتركًا</option>
          {subscriberOptions.map((subscriber) => (
            <option key={subscriber.id} value={subscriber.id}>
              {subscriber.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        تاريخ البداية *
        <input type="datetime-local" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} required />
      </label>
      <label>
        تاريخ النهاية *
        <input type="datetime-local" value={form.end_date} onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))} required />
      </label>
      <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
        {status && <span className="badge">{status}</span>}
        <button type="submit" disabled={disabled}>
          إضافة الاشتراك
        </button>
      </div>
    </form>
  );
}
