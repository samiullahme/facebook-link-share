import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';
import errorHandlerMiddleware from './middleware/errorHandler';

// Import reducers
import authReducer from './slices/authSlice';
import linksReducer from './linksSlice';
import sharesReducer from './sharesSlice';
import subscriptionsReducer from './subscriptionsSlice';
import reportsReducer from './reportsSlice';
import notificationsReducer from './notificationsSlice';
import usersReducer from './usersSlice';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // Only persist auth state
  blacklist: ['links', 'shares', 'reports', 'notifications', 'users', 'subscriptions'], // Don't persist these (fresh data on reload)
};

// Auth persist configuration (separate for sensitive data)
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['token', 'refreshToken', 'user', 'isAuthenticated'], // Only persist essential auth data
  blacklist: ['loading', 'error'], // Don't persist loading states
};



// Root reducer
const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  links: linksReducer,
  shares: sharesReducer,
  subscriptions: subscriptionsReducer,
  reports: reportsReducer,
  notifications: notificationsReducer,
  users: usersReducer,
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/PAUSE',
          'persist/PURGE',
          'persist/REGISTER',
          'persist/FLUSH',
        ],
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        ignoredPaths: ['_persist'],
      },
      immutableCheck: {
        ignoredPaths: ['_persist'],
      },
    }).concat(errorHandlerMiddleware),
  devTools: process.env.NODE_ENV !== 'production',
});

// Create persistor
export const persistor = persistStore(store);

// Export types for TypeScript (if needed)

// Helper function to reset store (for logout)
export const resetStore = () => {
  persistor.purge();
  store.dispatch({ type: 'RESET_STORE' });
};

// Store subscription for debugging in development
if (process.env.NODE_ENV === 'development') {
  store.subscribe(() => {
    const state = store.getState();
    // Log auth state changes
    if (state.auth.error) {
      console.warn('Auth Error:', state.auth.error);
    }
    // Log UI state changes
    if (state.ui.error) {
      console.warn('UI Error:', state.ui.error);
    }
  });
}

export default store;
