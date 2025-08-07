// Redux middleware to handle errors gracefully
const errorHandlerMiddleware = (store) => (next) => (action) => {
  try {
    return next(action);
  } catch (error) {
    console.error('Redux Error:', error);
    
    // Handle specific error types
    if (error.message.includes('Cannot read properties of undefined')) {
      console.warn('Undefined property access detected. This might be due to uninitialized state.');
      
      // Dispatch a generic error action if needed
      if (action.type && !action.type.includes('error')) {
        store.dispatch({
          type: `${action.type}_ERROR`,
          payload: 'State not properly initialized',
          error: true
        });
      }
    }
    
    // Re-throw the error so it can be caught by error boundaries
    throw error;
  }
};

export default errorHandlerMiddleware;