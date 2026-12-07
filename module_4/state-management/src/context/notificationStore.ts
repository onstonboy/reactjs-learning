import { createContext } from 'react';
import type { Dispatch } from 'react';

export interface Notice {
  id: string;
  message: string;
  tone: 'success' | 'error';
}

export interface NotificationState {
  notices: Notice[];
}

export type NotificationAction =
  | { type: 'added'; notice: Notice }
  | { type: 'dismissed'; id: string }
  | { type: 'cleared' };

export const initialNotificationState: NotificationState = { notices: [] };

export function notificationReducer(
  state: NotificationState,
  action: NotificationAction,
): NotificationState {
  switch (action.type) {
    case 'added':
      return { notices: [action.notice, ...state.notices].slice(0, 3) };
    case 'dismissed':
      return {
        notices: state.notices.filter((notice) => notice.id !== action.id),
      };
    case 'cleared':
      return initialNotificationState;
  }
}

export const NotificationStateContext = createContext<NotificationState | null>(
  null,
);
export const NotificationDispatchContext =
  createContext<Dispatch<NotificationAction> | null>(null);
