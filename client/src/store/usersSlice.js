/**
 * Users Redux Slice
 * Manages user profile and user management state for the Facebook Link Share Platform
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as usersAPI from '../services/usersAPI';

// Initial state
const initialState = {
  // Current user profile
  currentUser: null,
  profile: {
    personal: {},
    preferences: {},
    settings: {},
    avatar: null,
    socialAccounts: [],
    twoFactorAuth: {
      enabled: false,
      methods: [],
      backupCodes: []
    }
  },
  
  // User management (for admin)
  users: [],
  selectedUser: null,
  userRoles: [],
  userPermissions: [],
  
  // Account management
  accountStatus: 'active',
  loginHistory: [],
  sessions: [],
  devices: [],
  
  // Security
  securitySettings: {
    passwordLastChanged: null,
    loginNotifications: true,
    suspiciousActivityAlerts: true,
    sessionTimeout: 30
  },
  
  // Privacy settings
  privacySettings: {
    profileVisibility: 'private',
    dataSharing: false,
    analyticsOptOut: false,
    marketingEmails: true
  },
  
  // Billing and subscription info
  billingInfo: {
    paymentMethods: [],
    billingAddress: {},
    invoices: [],
    subscription: null
  },
  
  // Activity and usage
  activityLog: [],
  usageStatistics: {
    linksCreated: 0,
    sharesGenerated: 0,
    clicksReceived: 0,
    lastActive: null
  },
  
  // Team management
  team: {
    members: [],
    invitations: [],
    roles: [],
    permissions: []
  },
  
  // Filters and pagination
  filters: {
    search: '',
    role: '',
    status: '',
    dateRange: {
      start: null,
      end: null
    },
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  },
  
  // Loading states
  loading: {
    profile: false,
    users: false,
    update: false,
    delete: false,
    avatar: false,
    security: false,
    team: false,
    export: false
  },
  
  // Error states
  errors: {
    profile: null,
    users: null,
    update: null,
    delete: null,
    avatar: null,
    security: null,
    team: null,
    general: null
  },
  
  // UI state
  ui: {
    showProfileModal: false,
    showSecurityModal: false,
    showTeamModal: false,
    showDeleteConfirmation: false,
    selectedTab: 'profile',
    editMode: false
  },
  
  // Cache and metadata
  lastUpdated: null,
  cacheExpiry: null
};

// Async thunks

// Profile management
export const fetchCurrentUser = createAsyncThunk(
  'users/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getCurrentUser();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch current user');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'users/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updateProfile(profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const uploadAvatar = createAsyncThunk(
  'users/uploadAvatar',
  async (avatarFile, { rejectWithValue }) => {
    try {
      const response = await usersAPI.uploadAvatar(avatarFile);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload avatar');
    }
  }
);

export const deleteAvatar = createAsyncThunk(
  'users/deleteAvatar',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.deleteAvatar();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete avatar');
    }
  }
);

// Password and security
export const changePassword = createAsyncThunk(
  'users/changePassword',
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await usersAPI.changePassword(passwordData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to change password');
    }
  }
);

export const enableTwoFactorAuth = createAsyncThunk(
  'users/enableTwoFactorAuth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.enableTwoFactorAuth();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to enable 2FA');
    }
  }
);

export const disableTwoFactorAuth = createAsyncThunk(
  'users/disableTwoFactorAuth',
  async (verificationCode, { rejectWithValue }) => {
    try {
      const response = await usersAPI.disableTwoFactorAuth(verificationCode);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to disable 2FA');
    }
  }
);

export const generateBackupCodes = createAsyncThunk(
  'users/generateBackupCodes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.generateBackupCodes();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate backup codes');
    }
  }
);

// Account management
export const deactivateAccount = createAsyncThunk(
  'users/deactivateAccount',
  async (reason, { rejectWithValue }) => {
    try {
      const response = await usersAPI.deactivateAccount(reason);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to deactivate account');
    }
  }
);

export const deleteAccount = createAsyncThunk(
  'users/deleteAccount',
  async (confirmationData, { rejectWithValue }) => {
    try {
      const response = await usersAPI.deleteAccount(confirmationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete account');
    }
  }
);

export const exportUserData = createAsyncThunk(
  'users/exportUserData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.exportUserData();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export user data');
    }
  }
);

// Session management
export const fetchActiveSessions = createAsyncThunk(
  'users/fetchActiveSessions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getActiveSessions();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active sessions');
    }
  }
);

export const terminateSession = createAsyncThunk(
  'users/terminateSession',
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await usersAPI.terminateSession(sessionId);
      return { sessionId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to terminate session');
    }
  }
);

export const terminateAllSessions = createAsyncThunk(
  'users/terminateAllSessions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.terminateAllSessions();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to terminate all sessions');
    }
  }
);

// User management (admin)
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (params, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUsers(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchUserById = createAsyncThunk(
  'users/fetchUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUserById(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user');
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ userId, userData }, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updateUser(userId, userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await usersAPI.deleteUser(userId);
      return { userId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
    }
  }
);

// Team management
export const fetchTeamMembers = createAsyncThunk(
  'users/fetchTeamMembers',
  async (params, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getTeamMembers(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch team members');
    }
  }
);

export const inviteTeamMember = createAsyncThunk(
  'users/inviteTeamMember',
  async (invitationData, { rejectWithValue }) => {
    try {
      const response = await usersAPI.inviteTeamMember(invitationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to invite team member');
    }
  }
);

export const removeTeamMember = createAsyncThunk(
  'users/removeTeamMember',
  async (memberId, { rejectWithValue }) => {
    try {
      const response = await usersAPI.removeTeamMember(memberId);
      return { memberId, ...response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove team member');
    }
  }
);

export const updateTeamMemberRole = createAsyncThunk(
  'users/updateTeamMemberRole',
  async ({ memberId, role }, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updateTeamMemberRole(memberId, role);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update team member role');
    }
  }
);

// Activity and usage
export const fetchActivityLog = createAsyncThunk(
  'users/fetchActivityLog',
  async (params, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getActivityLog(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch activity log');
    }
  }
);

export const fetchUsageStatistics = createAsyncThunk(
  'users/fetchUsageStatistics',
  async (params, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUsageStatistics(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch usage statistics');
    }
  }
);

// Preferences and settings
export const updatePreferences = createAsyncThunk(
  'users/updatePreferences',
  async (preferences, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updatePreferences(preferences);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update preferences');
    }
  }
);

export const updatePrivacySettings = createAsyncThunk(
  'users/updatePrivacySettings',
  async (privacySettings, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updatePrivacySettings(privacySettings);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update privacy settings');
    }
  }
);

// Create the slice
const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    // Clear errors
    clearErrors: (state) => {
      state.errors = {
        profile: null,
        users: null,
        update: null,
        delete: null,
        avatar: null,
        security: null,
        team: null,
        general: null
      };
    },
    
    // Clear specific error
    clearError: (state, action) => {
      const errorType = action.payload;
      if (state.errors[errorType] !== undefined) {
        state.errors[errorType] = null;
      }
    },
    
    // Reset state
    resetUsersState: (state) => {
      Object.assign(state, initialState);
    },
    
    // Update filters
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    // Clear filters
    clearFilters: (state) => {
      state.filters = {
        search: '',
        role: '',
        status: '',
        dateRange: {
          start: null,
          end: null
        },
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };
    },
    
    // Update pagination
    updatePagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    
    // Set selected user
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    
    // Clear selected user
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
    
    // Toggle UI modals
    toggleProfileModal: (state) => {
      state.ui.showProfileModal = !state.ui.showProfileModal;
    },
    
    toggleSecurityModal: (state) => {
      state.ui.showSecurityModal = !state.ui.showSecurityModal;
    },
    
    toggleTeamModal: (state) => {
      state.ui.showTeamModal = !state.ui.showTeamModal;
    },
    
    toggleDeleteConfirmation: (state) => {
      state.ui.showDeleteConfirmation = !state.ui.showDeleteConfirmation;
    },
    
    // Set active tab
    setActiveTab: (state, action) => {
      state.ui.selectedTab = action.payload;
    },
    
    // Toggle edit mode
    toggleEditMode: (state) => {
      state.ui.editMode = !state.ui.editMode;
    },
    
    // Update profile locally
    updateProfileLocal: (state, action) => {
      state.profile = { ...state.profile, ...action.payload };
    },
    
    // Update current user locally
    updateCurrentUserLocal: (state, action) => {
      state.currentUser = { ...state.currentUser, ...action.payload };
    },
    
    // Add team member locally
    addTeamMemberLocal: (state, action) => {
      state.team.members.push(action.payload);
    },
    
    // Remove team member locally
    removeTeamMemberLocal: (state, action) => {
      const memberId = action.payload;
      state.team.members = state.team.members.filter(member => member.id !== memberId);
    },
    
    // Update session timeout
    updateSessionTimeout: (state, action) => {
      state.securitySettings.sessionTimeout = action.payload;
    },
    
    // Mark last active
    markLastActive: (state) => {
      state.usageStatistics.lastActive = new Date().toISOString();
    }
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading.profile = true;
        state.errors.profile = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading.profile = false;
        state.currentUser = action.payload.user;
        state.profile = action.payload.profile || state.profile;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading.profile = false;
        state.errors.profile = action.payload;
      })
      
      // Update profile
      .addCase(updateProfile.pending, (state) => {
        state.loading.update = true;
        state.errors.update = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading.update = false;
        state.profile = { ...state.profile, ...action.payload };
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading.update = false;
        state.errors.update = action.payload;
      })
      
      // Upload avatar
      .addCase(uploadAvatar.pending, (state) => {
        state.loading.avatar = true;
        state.errors.avatar = null;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        state.loading.avatar = false;
        state.profile.avatar = action.payload.avatarUrl;
        if (state.currentUser) {
          state.currentUser.avatar = action.payload.avatarUrl;
        }
      })
      .addCase(uploadAvatar.rejected, (state, action) => {
        state.loading.avatar = false;
        state.errors.avatar = action.payload;
      })
      
      // Delete avatar
      .addCase(deleteAvatar.fulfilled, (state) => {
        state.profile.avatar = null;
        if (state.currentUser) {
          state.currentUser.avatar = null;
        }
      })
      
      // Change password
      .addCase(changePassword.pending, (state) => {
        state.loading.security = true;
        state.errors.security = null;
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.loading.security = false;
        state.securitySettings.passwordLastChanged = new Date().toISOString();
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading.security = false;
        state.errors.security = action.payload;
      })
      
      // Enable 2FA
      .addCase(enableTwoFactorAuth.fulfilled, (state, action) => {
        state.profile.twoFactorAuth.enabled = true;
        state.profile.twoFactorAuth.methods = action.payload.methods || [];
      })
      
      // Disable 2FA
      .addCase(disableTwoFactorAuth.fulfilled, (state) => {
        state.profile.twoFactorAuth.enabled = false;
        state.profile.twoFactorAuth.methods = [];
        state.profile.twoFactorAuth.backupCodes = [];
      })
      
      // Generate backup codes
      .addCase(generateBackupCodes.fulfilled, (state, action) => {
        state.profile.twoFactorAuth.backupCodes = action.payload.backupCodes;
      })
      
      // Fetch active sessions
      .addCase(fetchActiveSessions.fulfilled, (state, action) => {
        state.sessions = action.payload.sessions || [];
      })
      
      // Terminate session
      .addCase(terminateSession.fulfilled, (state, action) => {
        const sessionId = action.payload.sessionId;
        state.sessions = state.sessions.filter(session => session.id !== sessionId);
      })
      
      // Terminate all sessions
      .addCase(terminateAllSessions.fulfilled, (state) => {
        state.sessions = [];
      })
      
      // Fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.loading.users = true;
        state.errors.users = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading.users = false;
        state.users = action.payload.users || [];
        state.pagination = {
          ...state.pagination,
          total: action.payload.total || 0,
          totalPages: action.payload.totalPages || 0
        };
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading.users = false;
        state.errors.users = action.payload;
      })
      
      // Fetch user by ID
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.selectedUser = action.payload;
      })
      
      // Update user
      .addCase(updateUser.fulfilled, (state, action) => {
        const updatedUser = action.payload;
        const index = state.users.findIndex(user => user.id === updatedUser.id);
        if (index !== -1) {
          state.users[index] = updatedUser;
        }
        if (state.selectedUser?.id === updatedUser.id) {
          state.selectedUser = updatedUser;
        }
      })
      
      // Delete user
      .addCase(deleteUser.fulfilled, (state, action) => {
        const userId = action.payload.userId;
        state.users = state.users.filter(user => user.id !== userId);
        if (state.selectedUser?.id === userId) {
          state.selectedUser = null;
        }
      })
      
      // Fetch team members
      .addCase(fetchTeamMembers.pending, (state) => {
        state.loading.team = true;
        state.errors.team = null;
      })
      .addCase(fetchTeamMembers.fulfilled, (state, action) => {
        state.loading.team = false;
        state.team.members = action.payload.members || [];
        state.team.invitations = action.payload.invitations || [];
      })
      .addCase(fetchTeamMembers.rejected, (state, action) => {
        state.loading.team = false;
        state.errors.team = action.payload;
      })
      
      // Invite team member
      .addCase(inviteTeamMember.fulfilled, (state, action) => {
        state.team.invitations.push(action.payload);
      })
      
      // Remove team member
      .addCase(removeTeamMember.fulfilled, (state, action) => {
        const memberId = action.payload.memberId;
        state.team.members = state.team.members.filter(member => member.id !== memberId);
      })
      
      // Update team member role
      .addCase(updateTeamMemberRole.fulfilled, (state, action) => {
        const updatedMember = action.payload;
        const index = state.team.members.findIndex(member => member.id === updatedMember.id);
        if (index !== -1) {
          state.team.members[index] = updatedMember;
        }
      })
      
      // Fetch activity log
      .addCase(fetchActivityLog.fulfilled, (state, action) => {
        state.activityLog = action.payload.activities || [];
      })
      
      // Fetch usage statistics
      .addCase(fetchUsageStatistics.fulfilled, (state, action) => {
        state.usageStatistics = { ...state.usageStatistics, ...action.payload };
      })
      
      // Update preferences
      .addCase(updatePreferences.fulfilled, (state, action) => {
        state.profile.preferences = { ...state.profile.preferences, ...action.payload };
      })
      
      // Update privacy settings
      .addCase(updatePrivacySettings.fulfilled, (state, action) => {
        state.privacySettings = { ...state.privacySettings, ...action.payload };
      })
      
      // Export user data
      .addCase(exportUserData.pending, (state) => {
        state.loading.export = true;
      })
      .addCase(exportUserData.fulfilled, (state) => {
        state.loading.export = false;
      })
      .addCase(exportUserData.rejected, (state, action) => {
        state.loading.export = false;
        state.errors.general = action.payload;
      });
  }
});

// Export actions
export const {
  clearErrors,
  clearError,
  resetUsersState,
  updateFilters,
  clearFilters,
  updatePagination,
  setSelectedUser,
  clearSelectedUser,
  toggleProfileModal,
  toggleSecurityModal,
  toggleTeamModal,
  toggleDeleteConfirmation,
  setActiveTab,
  toggleEditMode,
  updateProfileLocal,
  updateCurrentUserLocal,
  addTeamMemberLocal,
  removeTeamMemberLocal,
  updateSessionTimeout,
  markLastActive
} = usersSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.users.currentUser;
export const selectProfile = (state) => state.users.profile;
export const selectUsers = (state) => state.users.users;
export const selectSelectedUser = (state) => state.users.selectedUser;
export const selectTeamMembers = (state) => state.users.team.members;
export const selectActivityLog = (state) => state.users.activityLog;
export const selectUsageStatistics = (state) => state.users.usageStatistics;
export const selectSecuritySettings = (state) => state.users.securitySettings;
export const selectPrivacySettings = (state) => state.users.privacySettings;
export const selectActiveSessions = (state) => state.users.sessions;
export const selectUsersLoading = (state) => state.users.loading;
export const selectUsersErrors = (state) => state.users.errors;
export const selectUsersFilters = (state) => state.users.filters;
export const selectUsersPagination = (state) => state.users.pagination;
export const selectUsersUI = (state) => state.users.ui;

export default usersSlice.reducer;