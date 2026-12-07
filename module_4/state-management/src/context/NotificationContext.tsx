import { useReducer } from 'react';
import type { ReactNode } from 'react';
import {
  initialNotificationState,
  NotificationDispatchContext,
  notificationReducer,
  NotificationStateContext,
} from './notificationStore';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    notificationReducer,
    initialNotificationState,
  );
  return (
    <NotificationStateContext.Provider value={state}>
      <NotificationDispatchContext.Provider value={dispatch}>
        {children}
      </NotificationDispatchContext.Provider>
    </NotificationStateContext.Provider>
  );
}
