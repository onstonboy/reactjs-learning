import { useContext } from 'react';
import {
  NotificationDispatchContext,
  NotificationStateContext,
} from '../context/notificationStore';
import type { Notice } from '../context/notificationStore';

export function useNotifications() {
  const state = useContext(NotificationStateContext);
  const dispatch = useContext(NotificationDispatchContext);
  if (!state || !dispatch) {
    throw new Error(
      'useNotifications must be used inside NotificationProvider',
    );
  }
  const safeDispatch = dispatch;

  function notify(message: string, tone: Notice['tone'] = 'success') {
    const id = crypto.randomUUID();
    safeDispatch({ type: 'added', notice: { id, message, tone } });
    window.setTimeout(() => safeDispatch({ type: 'dismissed', id }), 3500);
  }

  return {
    notices: state.notices,
    notify,
    clear: () => safeDispatch({ type: 'cleared' }),
  };
}
