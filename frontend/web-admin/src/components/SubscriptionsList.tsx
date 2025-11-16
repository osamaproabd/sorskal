import { Subscription } from '../api';

interface Props {
  subscriptions: Subscription[];
}

export function SubscriptionsList({ subscriptions }: Props) {
  return (
    <div className="list">
      {subscriptions.map((subscription) => (
        <article key={subscription.id} className="list-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div>
              <strong>{subscription.subscriber.full_name || 'بدون اسم'} </strong>
              <span style={{ color: '#475569', marginInlineStart: '0.35rem' }}>{subscription.subscriber.phone_number}</span>
            </div>
            <span className={`badge status-${subscription.status.toLowerCase()}`}>{subscription.status}</span>
          </div>
          <p style={{ margin: '0.35rem 0 0.25rem' }}>البريد المرجعي: {subscription.subscriber.display_email || '—'}</p>
          <p style={{ margin: 0 }}>من {new Date(subscription.start_date).toLocaleString()} وحتى {new Date(subscription.end_date).toLocaleString()}</p>
          <small>
            الوقت المتبقي: {subscription.remaining.isExpired ? 'انتهى' : `${subscription.remaining.days} يوم / ${subscription.remaining.hours} ساعة`}
          </small>
        </article>
      ))}
      {subscriptions.length === 0 && <p>لا توجد اشتراكات بعد.</p>}
    </div>
  );
}
