import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Define state types
export interface GlobalState {
  isLoading: boolean;
  notifications: Notification[];
  currentTheme: 'red-orange'; // Sesuai preferensi desain
  currentUser: UserState | null;
  errors: ErrorState[];
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: number;
}

export interface UserState {
  id: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'PHARMACIST' | 'CASHIER' | 'USER';
  permissions: string[];
}

export interface ErrorState {
  id: string;
  source: string;
  message: string;
  timestamp: number;
  handled: boolean;
}

// Action types
type Action =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: Omit<Notification, 'id' | 'timestamp'> }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'SET_USER'; payload: UserState | null }
  | { type: 'ADD_ERROR'; payload: Omit<ErrorState, 'id' | 'timestamp' | 'handled'> }
  | { type: 'MARK_ERROR_HANDLED'; payload: string }
  | { type: 'CLEAR_ERRORS' };

// Initial state
const initialState: GlobalState = {
  isLoading: false,
  notifications: [],
  currentTheme: 'red-orange', // Menggunakan tema merah-oranye sesuai preferensi
  currentUser: null,
  errors: []
};

// Create context
const GlobalStateContext = createContext<{
  state: GlobalState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null
});

// Reducer function
function reducer(state: GlobalState, action: Action): GlobalState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };
    case 'ADD_NOTIFICATION':
      const newNotification: Notification = {
        id: Math.random().toString(36).substring(2, 9),
        ...action.payload,
        timestamp: Date.now()
      };
      return {
        ...state,
        notifications: [...state.notifications, newNotification]
      };
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(
          notification => notification.id !== action.payload
        )
      };
    case 'SET_USER':
      return {
        ...state,
        currentUser: action.payload
      };
    case 'ADD_ERROR':
      const newError: ErrorState = {
        id: Math.random().toString(36).substring(2, 9),
        ...action.payload,
        timestamp: Date.now(),
        handled: false
      };
      return {
        ...state,
        errors: [...state.errors, newError]
      };
    case 'MARK_ERROR_HANDLED':
      return {
        ...state,
        errors: state.errors.map(error =>
          error.id === action.payload ? { ...error, handled: true } : error
        )
      };
    case 'CLEAR_ERRORS':
      return {
        ...state,
        errors: []
      };
    default:
      return state;
  }
}

// Provider component
export const GlobalStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <GlobalStateContext.Provider value={{ state, dispatch }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

// Hook untuk menggunakan context
export const useGlobalState = () => useContext(GlobalStateContext);

// Custom hook untuk loading state
export const useLoading = () => {
  const { state, dispatch } = useGlobalState();
  
  const setLoading = (isLoading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: isLoading });
  };
  
  return { isLoading: state.isLoading, setLoading };
};

// Custom hook untuk notifications
export const useNotifications = () => {
  const { state, dispatch } = useGlobalState();
  
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      const notifId = state.notifications[state.notifications.length - 1]?.id;
      if (notifId) {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: notifId });
      }
    }, 5000);
  };
  
  const removeNotification = (id: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  };
  
  return {
    notifications: state.notifications,
    addNotification,
    removeNotification,
    notifySuccess: (message: string) => addNotification({ message, type: 'success' }),
    notifyError: (message: string) => addNotification({ message, type: 'error' }),
    notifyWarning: (message: string) => addNotification({ message, type: 'warning' }),
    notifyInfo: (message: string) => addNotification({ message, type: 'info' })
  };
};

// Custom hook untuk error handling
export const useErrorHandling = () => {
  const { state, dispatch } = useGlobalState();
  
  const addError = (error: Omit<ErrorState, 'id' | 'timestamp' | 'handled'>) => {
    dispatch({ type: 'ADD_ERROR', payload: error });
  };
  
  const markErrorHandled = (id: string) => {
    dispatch({ type: 'MARK_ERROR_HANDLED', payload: id });
  };
  
  const clearErrors = () => {
    dispatch({ type: 'CLEAR_ERRORS' });
  };
  
  return {
    errors: state.errors,
    addError,
    markErrorHandled,
    clearErrors
  };
};

// Custom hook untuk current user
export const useCurrentUser = () => {
  const { state, dispatch } = useGlobalState();
  
  const setUser = (user: UserState | null) => {
    dispatch({ type: 'SET_USER', payload: user });
  };
  
  return {
    currentUser: state.currentUser,
    setUser,
    isAdmin: state.currentUser?.role === 'ADMIN',
    isManager: state.currentUser?.role === 'MANAGER',
    isPharmacist: state.currentUser?.role === 'PHARMACIST',
    isCashier: state.currentUser?.role === 'CASHIER',
    hasPermission: (permission: string) => state.currentUser?.permissions.includes(permission) || false
  };
};
