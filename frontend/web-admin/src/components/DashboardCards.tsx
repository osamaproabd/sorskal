interface Props {
  totalSubscribers: number;
  activeSubscriptions: number;
  expiringSoon: number;
  unreadReminders: number;
}

export function DashboardCards({ totalSubscribers, activeSubscriptions, expiringSoon, unreadReminders }: Props) {
  return (
    <div className="dashboard-cards">
      <div className="dashboard-card">
        <h3>عدد المشتركين</h3>
        <strong>{totalSubscribers}</strong>
      </div>
      <div className="dashboard-card">
        <h3>اشتراكات فعّالة</h3>
        <strong>{activeSubscriptions}</strong>
      </div>
      <div className="dashboard-card">
        <h3>تنتهي خلال 7 أيام</h3>
        <strong>{expiringSoon}</strong>
      </div>
      <div className="dashboard-card">
        <h3>تنبيهات غير مقروءة</h3>
        <strong>{unreadReminders}</strong>
      </div>
    </div>
  );
}
