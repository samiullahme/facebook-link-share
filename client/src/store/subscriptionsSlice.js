/**
 * Subscriptions Redux Slice
 * Manages subscription-related state for the Facebook Link Share Platform
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as subscriptionsAPI from '../services/subscriptionsAPI';

// Initial state
const initialState = {
  // Current user's subscription
  currentSubscription: null,
  
  // Available subscription plans
  plans: [],
  
  // Subscription history
  subscriptionHistory: [],
  
  // Payment methods
  paymentMethods: [],
  
  // Invoices
  invoices: [],
  
  // Usage statistics
  usage: {
    linksSubmitted: 0,
    linksShared: 0,
    clicksTracked: 0,
    storageUsed: 0,
    apiCalls: 0,
    limits: {
      linksPerMonth: 0,
      sharesPerMonth: 0,
      storageLimit: 0,
      apiCallsPerMonth: 0
    },
    resetDate: null
  },
  
  // Billing information
  billingInfo: {
    name: '',
    email: '',
    address: {
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    taxId: ''
  },
  
  // Subscription features
  features: [],
  
  // Pagination
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  },
  
  // Loading states
  loading: {
    subscription: false,
    plans: false,
    history: false,
    payment: false,
    invoices: false,
    usage: false,
    billing: false,
    features: false,
    upgrade: false,
    downgrade: false,
    cancel: false
  },
  
  // Error states
  error: {
    subscription: null,
    plans: null,
    history: null,
    payment: null,
    invoices: null,
    usage: null,
    billing: null,
    features: null,
    upgrade: null,
    downgrade: null,
    cancel: null
  },
  
  // UI state
  selectedPlan: null,
  showUpgradeModal: false,
  showCancelModal: false,
  showPaymentModal: false,
  
  // Filters
  filters: {
    status: 'all',
    plan: 'all',
    dateFrom: null,
    dateTo: null
  }
};

// Async thunks

// Get current subscription
export const getCurrentSubscription = createAsyncThunk(
  'subscriptions/getCurrentSubscription',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getCurrentSubscription();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscription');
    }
  }
);

// Get subscription plans
export const getSubscriptionPlans = createAsyncThunk(
  'subscriptions/getSubscriptionPlans',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getSubscriptionPlans();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch plans');
    }
  }
);

// Subscribe to plan
export const subscribeToPlan = createAsyncThunk(
  'subscriptions/subscribeToPlan',
  async ({ planId, paymentMethodId, billingInfo }, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.subscribeToPlan(planId, paymentMethodId, billingInfo);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to subscribe');
    }
  }
);

// Upgrade subscription
export const upgradeSubscription = createAsyncThunk(
  'subscriptions/upgradeSubscription',
  async ({ planId, paymentMethodId }, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.upgradeSubscription(planId, paymentMethodId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upgrade subscription');
    }
  }
);

// Downgrade subscription
export const downgradeSubscription = createAsyncThunk(
  'subscriptions/downgradeSubscription',
  async ({ planId, effectiveDate }, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.downgradeSubscription(planId, effectiveDate);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to downgrade subscription');
    }
  }
);

// Cancel subscription
export const cancelSubscription = createAsyncThunk(
  'subscriptions/cancelSubscription',
  async ({ reason, feedback, effectiveDate }, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.cancelSubscription(reason, feedback, effectiveDate);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel subscription');
    }
  }
);

// Reactivate subscription
export const reactivateSubscription = createAsyncThunk(
  'subscriptions/reactivateSubscription',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.reactivateSubscription();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reactivate subscription');
    }
  }
);

// Get subscription history
export const getSubscriptionHistory = createAsyncThunk(
  'subscriptions/getSubscriptionHistory',
  async (params, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getSubscriptionHistory(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscription history');
    }
  }
);

// Get payment methods
export const getPaymentMethods = createAsyncThunk(
  'subscriptions/getPaymentMethods',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getPaymentMethods();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment methods');
    }
  }
);

// Add payment method
export const addPaymentMethod = createAsyncThunk(
  'subscriptions/addPaymentMethod',
  async (paymentMethodData, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.addPaymentMethod(paymentMethodData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add payment method');
    }
  }
);

// Update payment method
export const updatePaymentMethod = createAsyncThunk(
  'subscriptions/updatePaymentMethod',
  async ({ paymentMethodId, updateData }, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.updatePaymentMethod(paymentMethodId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update payment method');
    }
  }
);

// Delete payment method
export const deletePaymentMethod = createAsyncThunk(
  'subscriptions/deletePaymentMethod',
  async (paymentMethodId, { rejectWithValue }) => {
    try {
      await subscriptionsAPI.deletePaymentMethod(paymentMethodId);
      return paymentMethodId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete payment method');
    }
  }
);

// Set default payment method
export const setDefaultPaymentMethod = createAsyncThunk(
  'subscriptions/setDefaultPaymentMethod',
  async (paymentMethodId, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.setDefaultPaymentMethod(paymentMethodId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to set default payment method');
    }
  }
);

// Get invoices
export const getInvoices = createAsyncThunk(
  'subscriptions/getInvoices',
  async (params, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getInvoices(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch invoices');
    }
  }
);

// Get usage statistics
export const getUsageStatistics = createAsyncThunk(
  'subscriptions/getUsageStatistics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getUsageStatistics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch usage statistics');
    }
  }
);

// Get billing information
export const getBillingInfo = createAsyncThunk(
  'subscriptions/getBillingInfo',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getBillingInfo();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch billing information');
    }
  }
);

// Update billing information
export const updateBillingInfo = createAsyncThunk(
  'subscriptions/updateBillingInfo',
  async (billingData, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.updateBillingInfo(billingData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update billing information');
    }
  }
);

// Get subscription features
export const getSubscriptionFeatures = createAsyncThunk(
  'subscriptions/getSubscriptionFeatures',
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionsAPI.getSubscriptionFeatures();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscription features');
    }
  }
);

// Create subscription slice
const subscriptionsSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {
    // Clear errors
    clearError: (state, action) => {
      const { errorType } = action.payload;
      if (errorType) {
        state.error[errorType] = null;
      } else {
        Object.keys(state.error).forEach(key => {
          state.error[key] = null;
        });
      }
    },
    
    // Clear all subscription state
    clearSubscriptionState: (state) => {
      return { ...initialState };
    },
    
    // Set selected plan
    setSelectedPlan: (state, action) => {
      state.selectedPlan = action.payload;
    },
    
    // Toggle modals
    toggleUpgradeModal: (state, action) => {
      state.showUpgradeModal = action.payload ?? !state.showUpgradeModal;
    },
    
    toggleCancelModal: (state, action) => {
      state.showCancelModal = action.payload ?? !state.showCancelModal;
    },
    
    togglePaymentModal: (state, action) => {
      state.showPaymentModal = action.payload ?? !state.showPaymentModal;
    },
    
    // Update filters
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    // Reset filters
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    
    // Update pagination
    updatePagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    
    // Set loading state
    setLoading: (state, action) => {
      const { type, loading } = action.payload;
      state.loading[type] = loading;
    },
    
    // Update usage in real-time
    updateUsage: (state, action) => {
      state.usage = { ...state.usage, ...action.payload };
    },
    
    // Update current subscription
    updateCurrentSubscription: (state, action) => {
      state.currentSubscription = { ...state.currentSubscription, ...action.payload };
    }
  },
  
  extraReducers: (builder) => {
    // Get current subscription
    builder
      .addCase(getCurrentSubscription.pending, (state) => {
        state.loading.subscription = true;
        state.error.subscription = null;
      })
      .addCase(getCurrentSubscription.fulfilled, (state, action) => {
        state.loading.subscription = false;
        state.currentSubscription = action.payload.subscription;
        state.usage = action.payload.usage || state.usage;
        state.features = action.payload.features || state.features;
      })
      .addCase(getCurrentSubscription.rejected, (state, action) => {
        state.loading.subscription = false;
        state.error.subscription = action.payload;
      })
      
      // Get subscription plans
      .addCase(getSubscriptionPlans.pending, (state) => {
        state.loading.plans = true;
        state.error.plans = null;
      })
      .addCase(getSubscriptionPlans.fulfilled, (state, action) => {
        state.loading.plans = false;
        state.plans = action.payload.plans;
      })
      .addCase(getSubscriptionPlans.rejected, (state, action) => {
        state.loading.plans = false;
        state.error.plans = action.payload;
      })
      
      // Subscribe to plan
      .addCase(subscribeToPlan.pending, (state) => {
        state.loading.upgrade = true;
        state.error.upgrade = null;
      })
      .addCase(subscribeToPlan.fulfilled, (state, action) => {
        state.loading.upgrade = false;
        state.currentSubscription = action.payload.subscription;
        state.showUpgradeModal = false;
        state.showPaymentModal = false;
      })
      .addCase(subscribeToPlan.rejected, (state, action) => {
        state.loading.upgrade = false;
        state.error.upgrade = action.payload;
      })
      
      // Upgrade subscription
      .addCase(upgradeSubscription.pending, (state) => {
        state.loading.upgrade = true;
        state.error.upgrade = null;
      })
      .addCase(upgradeSubscription.fulfilled, (state, action) => {
        state.loading.upgrade = false;
        state.currentSubscription = action.payload.subscription;
        state.showUpgradeModal = false;
      })
      .addCase(upgradeSubscription.rejected, (state, action) => {
        state.loading.upgrade = false;
        state.error.upgrade = action.payload;
      })
      
      // Downgrade subscription
      .addCase(downgradeSubscription.pending, (state) => {
        state.loading.downgrade = true;
        state.error.downgrade = null;
      })
      .addCase(downgradeSubscription.fulfilled, (state, action) => {
        state.loading.downgrade = false;
        state.currentSubscription = action.payload.subscription;
      })
      .addCase(downgradeSubscription.rejected, (state, action) => {
        state.loading.downgrade = false;
        state.error.downgrade = action.payload;
      })
      
      // Cancel subscription
      .addCase(cancelSubscription.pending, (state) => {
        state.loading.cancel = true;
        state.error.cancel = null;
      })
      .addCase(cancelSubscription.fulfilled, (state, action) => {
        state.loading.cancel = false;
        state.currentSubscription = action.payload.subscription;
        state.showCancelModal = false;
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.loading.cancel = false;
        state.error.cancel = action.payload;
      })
      
      // Reactivate subscription
      .addCase(reactivateSubscription.pending, (state) => {
        state.loading.subscription = true;
        state.error.subscription = null;
      })
      .addCase(reactivateSubscription.fulfilled, (state, action) => {
        state.loading.subscription = false;
        state.currentSubscription = action.payload.subscription;
      })
      .addCase(reactivateSubscription.rejected, (state, action) => {
        state.loading.subscription = false;
        state.error.subscription = action.payload;
      })
      
      // Get subscription history
      .addCase(getSubscriptionHistory.pending, (state) => {
        state.loading.history = true;
        state.error.history = null;
      })
      .addCase(getSubscriptionHistory.fulfilled, (state, action) => {
        state.loading.history = false;
        state.subscriptionHistory = action.payload.history;
        state.pagination = action.payload.pagination;
      })
      .addCase(getSubscriptionHistory.rejected, (state, action) => {
        state.loading.history = false;
        state.error.history = action.payload;
      })
      
      // Get payment methods
      .addCase(getPaymentMethods.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(getPaymentMethods.fulfilled, (state, action) => {
        state.loading.payment = false;
        state.paymentMethods = action.payload.paymentMethods;
      })
      .addCase(getPaymentMethods.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload;
      })
      
      // Add payment method
      .addCase(addPaymentMethod.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(addPaymentMethod.fulfilled, (state, action) => {
        state.loading.payment = false;
        state.paymentMethods.push(action.payload.paymentMethod);
        state.showPaymentModal = false;
      })
      .addCase(addPaymentMethod.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload;
      })
      
      // Update payment method
      .addCase(updatePaymentMethod.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(updatePaymentMethod.fulfilled, (state, action) => {
        state.loading.payment = false;
        const index = state.paymentMethods.findIndex(pm => pm.id === action.payload.paymentMethod.id);
        if (index !== -1) {
          state.paymentMethods[index] = action.payload.paymentMethod;
        }
      })
      .addCase(updatePaymentMethod.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload;
      })
      
      // Delete payment method
      .addCase(deletePaymentMethod.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(deletePaymentMethod.fulfilled, (state, action) => {
        state.loading.payment = false;
        state.paymentMethods = state.paymentMethods.filter(pm => pm.id !== action.payload);
      })
      .addCase(deletePaymentMethod.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload;
      })
      
      // Set default payment method
      .addCase(setDefaultPaymentMethod.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(setDefaultPaymentMethod.fulfilled, (state, action) => {
        state.loading.payment = false;
        state.paymentMethods = state.paymentMethods.map(pm => ({
          ...pm,
          isDefault: pm.id === action.payload.paymentMethod.id
        }));
      })
      .addCase(setDefaultPaymentMethod.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload;
      })
      
      // Get invoices
      .addCase(getInvoices.pending, (state) => {
        state.loading.invoices = true;
        state.error.invoices = null;
      })
      .addCase(getInvoices.fulfilled, (state, action) => {
        state.loading.invoices = false;
        state.invoices = action.payload.invoices;
        state.pagination = action.payload.pagination;
      })
      .addCase(getInvoices.rejected, (state, action) => {
        state.loading.invoices = false;
        state.error.invoices = action.payload;
      })
      
      // Get usage statistics
      .addCase(getUsageStatistics.pending, (state) => {
        state.loading.usage = true;
        state.error.usage = null;
      })
      .addCase(getUsageStatistics.fulfilled, (state, action) => {
        state.loading.usage = false;
        state.usage = action.payload.usage;
      })
      .addCase(getUsageStatistics.rejected, (state, action) => {
        state.loading.usage = false;
        state.error.usage = action.payload;
      })
      
      // Get billing information
      .addCase(getBillingInfo.pending, (state) => {
        state.loading.billing = true;
        state.error.billing = null;
      })
      .addCase(getBillingInfo.fulfilled, (state, action) => {
        state.loading.billing = false;
        state.billingInfo = action.payload.billingInfo;
      })
      .addCase(getBillingInfo.rejected, (state, action) => {
        state.loading.billing = false;
        state.error.billing = action.payload;
      })
      
      // Update billing information
      .addCase(updateBillingInfo.pending, (state) => {
        state.loading.billing = true;
        state.error.billing = null;
      })
      .addCase(updateBillingInfo.fulfilled, (state, action) => {
        state.loading.billing = false;
        state.billingInfo = action.payload.billingInfo;
      })
      .addCase(updateBillingInfo.rejected, (state, action) => {
        state.loading.billing = false;
        state.error.billing = action.payload;
      })
      
      // Get subscription features
      .addCase(getSubscriptionFeatures.pending, (state) => {
        state.loading.features = true;
        state.error.features = null;
      })
      .addCase(getSubscriptionFeatures.fulfilled, (state, action) => {
        state.loading.features = false;
        state.features = action.payload.features;
      })
      .addCase(getSubscriptionFeatures.rejected, (state, action) => {
        state.loading.features = false;
        state.error.features = action.payload;
      });
  }
});

// Export actions
export const {
  clearError,
  clearSubscriptionState,
  setSelectedPlan,
  toggleUpgradeModal,
  toggleCancelModal,
  togglePaymentModal,
  updateFilters,
  resetFilters,
  updatePagination,
  setLoading,
  updateUsage,
  updateCurrentSubscription
} = subscriptionsSlice.actions;

// Selectors
export const selectCurrentSubscription = (state) => state.subscriptions.currentSubscription;
export const selectSubscriptionPlans = (state) => state.subscriptions.plans;
export const selectSubscriptionHistory = (state) => state.subscriptions.subscriptionHistory;
export const selectPaymentMethods = (state) => state.subscriptions.paymentMethods;
export const selectInvoices = (state) => state.subscriptions.invoices;
export const selectUsageStatistics = (state) => state.subscriptions.usage;
export const selectBillingInfo = (state) => state.subscriptions.billingInfo;
export const selectSubscriptionFeatures = (state) => state.subscriptions.features;
export const selectSubscriptionLoading = (state) => state.subscriptions.loading;
export const selectSubscriptionError = (state) => state.subscriptions.error;
export const selectSelectedPlan = (state) => state.subscriptions.selectedPlan;
export const selectSubscriptionModals = (state) => ({
  showUpgradeModal: state.subscriptions.showUpgradeModal,
  showCancelModal: state.subscriptions.showCancelModal,
  showPaymentModal: state.subscriptions.showPaymentModal
});
export const selectSubscriptionFilters = (state) => state.subscriptions.filters;
export const selectSubscriptionPagination = (state) => state.subscriptions.pagination;

// Complex selectors
export const selectIsSubscriptionActive = (state) => {
  const subscription = state.subscriptions.currentSubscription;
  return subscription && subscription.status === 'active';
};

export const selectSubscriptionLimits = (state) => {
  const usage = state.subscriptions.usage;
  return {
    linksUsagePercentage: usage.limits.linksPerMonth > 0 ? (usage.linksSubmitted / usage.limits.linksPerMonth) * 100 : 0,
    sharesUsagePercentage: usage.limits.sharesPerMonth > 0 ? (usage.linksShared / usage.limits.sharesPerMonth) * 100 : 0,
    storageUsagePercentage: usage.limits.storageLimit > 0 ? (usage.storageUsed / usage.limits.storageLimit) * 100 : 0,
    apiUsagePercentage: usage.limits.apiCallsPerMonth > 0 ? (usage.apiCalls / usage.limits.apiCallsPerMonth) * 100 : 0
  };
};

export const selectDefaultPaymentMethod = (state) => {
  return state.subscriptions.paymentMethods.find(pm => pm.isDefault);
};

export const selectCanUpgrade = (state) => {
  const subscription = state.subscriptions.currentSubscription;
  const plans = state.subscriptions.plans;
  
  if (!subscription || !plans.length) return false;
  
  const currentPlan = plans.find(plan => plan.id === subscription.planId);
  if (!currentPlan) return false;
  
  return plans.some(plan => plan.tier > currentPlan.tier);
};

export const selectCanDowngrade = (state) => {
  const subscription = state.subscriptions.currentSubscription;
  const plans = state.subscriptions.plans;
  
  if (!subscription || !plans.length) return false;
  
  const currentPlan = plans.find(plan => plan.id === subscription.planId);
  if (!currentPlan) return false;
  
  return plans.some(plan => plan.tier < currentPlan.tier);
};

export default subscriptionsSlice.reducer;