import React from 'react';
import { Bell, CheckCheck, ArrowDownLeft, ArrowUpRight, AlertTriangle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { usePortfolioStore } from '@/store';
import { formatDate } from '@/utils/format';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, clearNotifications } = usePortfolioStore();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="animate-fade-in">
      <Header
        title={`Notifications${unread > 0 ? ` (${unread})` : ''}`}
        subtitle="Trade confirmations and price alerts."
      />

      <div className="px-4 lg:px-8 py-4 lg:py-6">
        <div className="card p-4 lg:p-6 max-w-2xl">
          {notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={32} className="text-[#e2e2d0] mx-auto mb-3" />
              <p className="text-[#9a9a70] text-sm">No notifications yet.</p>
              <p className="text-xs text-[#9a9a70] mt-1">Trade confirmations will appear here.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-[#9a9a70]">{notifications.length} total · {unread} unread</p>
                <button
                  onClick={clearNotifications}
                  className="flex items-center gap-1.5 text-xs text-[#9a9a70] hover:text-[#5a5a40] transition-colors font-medium"
                >
                  <CheckCheck size={14} /> Clear all
                </button>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => {
                  const isBuy = n.message.includes('Bought');
                  const bgClass = n.read ? '' : 'bg-[#f4f4ec]';
                  const iconBg = n.type === 'trade' ? (isBuy ? 'bg-[#f0fdf4]' : 'bg-[#fff0f0]') : n.type === 'alert' ? 'bg-[#fffbeb]' : 'bg-[#eff6ff]';
                  const IconComp = n.type === 'trade'
                    ? (isBuy ? ArrowDownLeft : ArrowUpRight)
                    : n.type === 'alert' ? AlertTriangle : Bell;
                  const iconColor = n.type === 'trade'
                    ? (isBuy ? 'text-[#16a34a]' : 'text-[#dc2626]')
                    : n.type === 'alert' ? 'text-[#d97706]' : 'text-[#2563eb]';

                  return (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`flex items-start gap-3 p-3 lg:p-4 rounded-xl cursor-pointer transition-all hover:bg-[#eaeada] ${bgClass}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                        <IconComp size={14} className={iconColor} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1a1a0e]">{n.title}</p>
                          {!n.read && <span className="w-2 h-2 bg-[#2563eb] rounded-full shrink-0" />}
                        </div>
                        <p className="text-xs text-[#5a5a40] mt-0.5 leading-relaxed break-words">{n.message}</p>
                        <p className="text-xs text-[#9a9a70] mt-1">{formatDate(n.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
