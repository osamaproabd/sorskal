import { FormEvent, useState } from 'react';
import { SubscriberPayload } from '../api';

interface Props {
  onSubmit: (payload: SubscriberPayload) => Promise<void>;
}

const initialState: SubscriberPayload = {
  full_name: '',
  phone_number: '',
  display_email: '',
  notes: ''
};

export function SubscriberForm({ onSubmit }: Props) {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
    setStatus('تم حفظ المشترك');
    setForm(initialState);
    setTimeout(() => setStatus(null), 2500);
  };

  return (
    <form className="form-grid grid-2" onSubmit={handleSubmit}>
      <label>
        الاسم الكامل
        <input value={form.full_name} onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))} />
      </label>
      <label>
        رقم الجوال *
        <input
          value={form.phone_number}
          onChange={(e) => setForm((prev) => ({ ...prev, phone_number: e.target.value }))}
          required
        />
      </label>
      <label>
        البريد المرجعي
        <input
          value={form.display_email}
          onChange={(e) => setForm((prev) => ({ ...prev, display_email: e.target.value }))}
        />
      </label>
      <label>
        ملاحظات
        <textarea value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
      </label>
      <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
        {status && <span className="badge">{status}</span>}
        <button type="submit">حفظ المشترك</button>
      </div>
    </form>
  );
}
