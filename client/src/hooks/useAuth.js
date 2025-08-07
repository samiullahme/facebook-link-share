import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';

export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const login = useCallback(async (credentials) => {
    // TODO: Implement login logic
    console.log('Login called with:', credentials);
  }, [dispatch]);

  const logout = useCallback(async () => {
    // TODO: Implement logout logic
    console.log('Logout called');
  }, [dispatch]);

  const register = useCallback(async (userData) => {
    // TODO: Implement register logic
    console.log('Register called with:', userData);
  }, [dispatch]);

  return {
    ...auth,
    login,
    logout,
    register
  };
};