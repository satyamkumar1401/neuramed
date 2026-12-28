import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import { demoStore } from '../data/demoStore.js';

export function startReminderAndExpiryScheduler() {
  // Runs every 15 minutes to check approaching expiry dates and generate alerts
  const task = cron.schedule('*/15 * * * *', () => {
    const now = new Date();
    demoStore.medicines.forEach((med) => {
      const exp = new Date(med.expiry_date);
      const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
      if (diffDays <= 7 && diffDays >= 0) {
        const alreadyExists = demoStore.notifications.some(
          (n) =>
            n.user_id === med.user_id &&
            n.type === 'expiry_warning' &&
            n.title.includes(med.name)
        );
        if (!alreadyExists) {
          demoStore.notifications.unshift({
            id: uuidv4(),
            user_id: med.user_id,
            type: 'expiry_warning',
            title: `Expiring in ${diffDays} days: ${med.name}`,
            message: `${med.name} expires on ${med.expiry_date}. Please check usability.`,
            read: false,
            created_at: new Date().toISOString(),
          });
        }
      }
    });
  });

  return task;
}
