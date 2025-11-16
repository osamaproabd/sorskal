import { Reminder } from '../api';

interface Props {
  reminders: Reminder[];
  onMarkRead: (reminderId: number) => Promise<void>;
}

export function RemindersList({ reminders, onMarkRead }: Props) {
  return (
    <div className="list">
      {reminders.map((reminder) => (
        <article key={reminder.id} className="list-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{reminder.subscription.subscriber.full_name || 'بدون اسم'}</strong>
              <p style={{ margin: '0.25rem 0 0', color: '#475569' }}>{reminder.subscription.subscriber.phone_number}</p>
            </div>
            {!reminder.is_read && (
              <button onClick={() => onMarkRead(reminder.id)} style={{ background: '#16a34a' }}>
                تم الاطلاع
              </button>
            )}
          </div>
          <p style={{ margin: '0.25rem 0' }}>نوع التذكير: {reminder.reminder_type}</p>
          <small>ينتهي الاشتراك في {new Date(reminder.subscription.end_date).toLocaleString()}</small>
        </article>
      ))}
      {reminders.length === 0 && <p>لا توجد تنبيهات جديدة.</p>}
    </div>
  );
}
