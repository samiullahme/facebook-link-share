import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as linksAPI from '../services/linksAPI';

// Initial state
const initialState = {
  links: [],
  currentLink: null,
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  loading: false,
  error: null,
  filters: {
    status: 'all',
    category: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: ''
  },
  statistics: {
    total: 0,
    pending: 0,
    verified: 0,
    rejected: 0,
    totalShares: 0,
    totalClicks: 0
  },
  categories: [],
  submissionLoading: false,
  submissionError: null
};

// Async thunks
export const fetchLinks = createAsyncThunk(
  'links/fetchLinks',
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.getLinks({ page, limit, ...filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch links');
    }
  }
);

export const fetchLinkById = createAsyncThunk(
  'links/fetchLinkById',
  async (linkId, { rejectWithValue }) => {
    try {
      const response = await linksAPI.getLinkById(linkId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch link');
    }
  }
);

export const submitLink = createAsyncThunk(
  'links/submitLink',
  async (linkData, { rejectWithValue }) => {
    try {
      const response = await linksAPI.submitLink(linkData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit link');
    }
  }
);

export const updateLink = createAsyncThunk(
  'links/updateLink',
  async ({ linkId, updateData }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.updateLink(linkId, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update link');
    }
  }
);

export const deleteLink = createAsyncThunk(
  'links/deleteLink',
  async (linkId, { rejectWithValue }) => {
    try {
      await linksAPI.deleteLink(linkId);
      return linkId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete link');
    }
  }
);

export const verifyLink = createAsyncThunk(
  'links/verifyLink',
  async ({ linkId, verificationData }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.verifyLink(linkId, verificationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to verify link');
    }
  }
);

export const rejectLink = createAsyncThunk(
  'links/rejectLink',
  async ({ linkId, rejectionData }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.rejectLink(linkId, rejectionData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject link');
    }
  }
);

export const fetchPendingLinks = createAsyncThunk(
  'links/fetchPendingLinks',
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.getPendingLinks({ page, limit, ...filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pending links');
    }
  }
);

export const fetchLinkStatistics = createAsyncThunk(
  'links/fetchLinkStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await linksAPI.getLinkStatistics();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch link statistics');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'links/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await linksAPI.getCategories();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const bulkVerifyLinks = createAsyncThunk(
  'links/bulkVerifyLinks',
  async ({ linkIds, verificationData }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.bulkVerifyLinks(linkIds, verificationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to bulk verify links');
    }
  }
);

export const searchLinks = createAsyncThunk(
  'links/searchLinks',
  async ({ query, filters = {} }, { rejectWithValue }) => {
    try {
      const response = await linksAPI.searchLinks({ query, ...filters });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search links');
    }
  }
);

// Slice
const linksSlice = createSlice({
  name: 'links',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.submissionError = null;
    },
    clearCurrentLink: (state) => {
      state.currentLink = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    updateLinkInList: (state, action) => {
      const { linkId, updateData } = action.payload;
      const linkIndex = state.links.findIndex(link => link.id === linkId);
      if (linkIndex !== -1) {
        state.links[linkIndex] = { ...state.links[linkIndex], ...updateData };
      }
    },
    removeLinkFromList: (state, action) => {
      const linkId = action.payload;
      state.links = state.links.filter(link => link.id !== linkId);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    addLinkToList: (state, action) => {
      const newLink = action.payload;
      state.links.unshift(newLink);
      state.totalCount += 1;
    },
    clearLinks: (state) => {
      state.links = [];
      state.totalCount = 0;
      state.currentPage = 1;
      state.totalPages = 1;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setSubmissionLoading: (state, action) => {
      state.submissionLoading = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch links
      .addCase(fetchLinks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLinks.fulfilled, (state, action) => {
        state.loading = false;
        state.links = action.payload.links;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchLinks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch link by ID
      .addCase(fetchLinkById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLinkById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentLink = action.payload;
      })
      .addCase(fetchLinkById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Submit link
      .addCase(submitLink.pending, (state) => {
        state.submissionLoading = true;
        state.submissionError = null;
      })
      .addCase(submitLink.fulfilled, (state, action) => {
        state.submissionLoading = false;
        state.links.unshift(action.payload);
        state.totalCount += 1;
        state.statistics.total += 1;
        state.statistics.pending += 1;
      })
      .addCase(submitLink.rejected, (state, action) => {
        state.submissionLoading = false;
        state.submissionError = action.payload;
      })
      
      // Update link
      .addCase(updateLink.fulfilled, (state, action) => {
        const updatedLink = action.payload;
        const linkIndex = state.links.findIndex(link => link.id === updatedLink.id);
        if (linkIndex !== -1) {
          state.links[linkIndex] = updatedLink;
        }
        if (state.currentLink && state.currentLink.id === updatedLink.id) {
          state.currentLink = updatedLink;
        }
      })
      
      // Delete link
      .addCase(deleteLink.fulfilled, (state, action) => {
        const linkId = action.payload;
        state.links = state.links.filter(link => link.id !== linkId);
        state.totalCount = Math.max(0, state.totalCount - 1);
        state.statistics.total = Math.max(0, state.statistics.total - 1);
        if (state.currentLink && state.currentLink.id === linkId) {
          state.currentLink = null;
        }
      })
      
      // Verify link
      .addCase(verifyLink.fulfilled, (state, action) => {
        const verifiedLink = action.payload;
        const linkIndex = state.links.findIndex(link => link.id === verifiedLink.id);
        if (linkIndex !== -1) {
          state.links[linkIndex] = verifiedLink;
        }
        if (state.currentLink && state.currentLink.id === verifiedLink.id) {
          state.currentLink = verifiedLink;
        }
        // Update statistics
        if (verifiedLink.status === 'verified') {
          state.statistics.pending = Math.max(0, state.statistics.pending - 1);
          state.statistics.verified += 1;
        }
      })
      
      // Reject link
      .addCase(rejectLink.fulfilled, (state, action) => {
        const rejectedLink = action.payload;
        const linkIndex = state.links.findIndex(link => link.id === rejectedLink.id);
        if (linkIndex !== -1) {
          state.links[linkIndex] = rejectedLink;
        }
        if (state.currentLink && state.currentLink.id === rejectedLink.id) {
          state.currentLink = rejectedLink;
        }
        // Update statistics
        if (rejectedLink.status === 'rejected') {
          state.statistics.pending = Math.max(0, state.statistics.pending - 1);
          state.statistics.rejected += 1;
        }
      })
      
      // Fetch pending links
      .addCase(fetchPendingLinks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingLinks.fulfilled, (state, action) => {
        state.loading = false;
        state.links = action.payload.links;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchPendingLinks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch link statistics
      .addCase(fetchLinkStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      
      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      
      // Bulk verify links
      .addCase(bulkVerifyLinks.fulfilled, (state, action) => {
        const { verifiedLinks, failedLinks } = action.payload;
        
        // Update verified links in the list
        verifiedLinks.forEach(verifiedLink => {
          const linkIndex = state.links.findIndex(link => link.id === verifiedLink.id);
          if (linkIndex !== -1) {
            state.links[linkIndex] = verifiedLink;
          }
        });
        
        // Update statistics
        state.statistics.pending = Math.max(0, state.statistics.pending - verifiedLinks.length);
        state.statistics.verified += verifiedLinks.length;
      })
      
      // Search links
      .addCase(searchLinks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchLinks.fulfilled, (state, action) => {
        state.loading = false;
        state.links = action.payload.links;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(searchLinks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// Actions
export const {
  clearError,
  clearCurrentLink,
  setFilters,
  resetFilters,
  setCurrentPage,
  updateLinkInList,
  removeLinkFromList,
  addLinkToList,
  clearLinks,
  setLoading,
  setSubmissionLoading
} = linksSlice.actions;

// Selectors
export const selectLinks = (state) => state.links.links;
export const selectCurrentLink = (state) => state.links.currentLink;
export const selectLinksLoading = (state) => state.links.loading;
export const selectLinksError = (state) => state.links.error;
export const selectSubmissionLoading = (state) => state.links.submissionLoading;
export const selectSubmissionError = (state) => state.links.submissionError;
export const selectTotalCount = (state) => state.links.totalCount;
export const selectCurrentPage = (state) => state.links.currentPage;
export const selectTotalPages = (state) => state.links.totalPages;
export const selectFilters = (state) => state.links.filters;
export const selectLinkStatistics = (state) => state.links.statistics;
export const selectCategories = (state) => state.links.categories;

// Complex selectors
export const selectFilteredLinks = (state) => {
  const { links, filters } = state.links;
  let filteredLinks = [...links];
  
  // Apply status filter
  if (filters.status !== 'all') {
    filteredLinks = filteredLinks.filter(link => link.status === filters.status);
  }
  
  // Apply category filter
  if (filters.category !== 'all') {
    filteredLinks = filteredLinks.filter(link => link.category === filters.category);
  }
  
  // Apply search filter
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filteredLinks = filteredLinks.filter(link => 
      link.title.toLowerCase().includes(searchTerm) ||
      link.description.toLowerCase().includes(searchTerm) ||
      link.url.toLowerCase().includes(searchTerm)
    );
  }
  
  return filteredLinks;
};

export const selectLinkById = (state, linkId) => {
  return state.links.links.find(link => link.id === linkId);
};

export const selectPendingLinksCount = (state) => {
  return state.links.links.filter(link => link.status === 'pending').length;
};

export const selectVerifiedLinksCount = (state) => {
  return state.links.links.filter(link => link.status === 'verified').length;
};

export const selectRejectedLinksCount = (state) => {
  return state.links.links.filter(link => link.status === 'rejected').length;
};

export const selectHasNextPage = (state) => {
  return state.links.currentPage < state.links.totalPages;
};

export const selectHasPreviousPage = (state) => {
  return state.links.currentPage > 1;
};

export default linksSlice.reducer;