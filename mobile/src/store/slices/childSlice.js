import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { childAPI } from '../../services/api';

// Async thunks
export const fetchChildren = createAsyncThunk(
  'child/fetchChildren',
  async (_, { rejectWithValue }) => {
    try {
      const response = await childAPI.getChildren();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch children');
    }
  }
);

export const createChild = createAsyncThunk(
  'child/createChild',
  async (childData, { rejectWithValue }) => {
    try {
      const response = await childAPI.createChild(childData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create child');
    }
  }
);

export const updateChild = createAsyncThunk(
  'child/updateChild',
  async ({ childId, updates }, { rejectWithValue }) => {
    try {
      const response = await childAPI.updateChild(childId, updates);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update child');
    }
  }
);

export const deleteChild = createAsyncThunk(
  'child/deleteChild',
  async (childId, { rejectWithValue }) => {
    try {
      await childAPI.deleteChild(childId);
      return childId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete child');
    }
  }
);

export const fetchChildById = createAsyncThunk(
  'child/fetchChildById',
  async (childId, { rejectWithValue }) => {
    try {
      const response = await childAPI.getChildById(childId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch child');
    }
  }
);

// Initial state
const initialState = {
  children: [],
  selectedChild: null,
  loading: false,
  error: null,
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
};

// Slice
const childSlice = createSlice({
  name: 'child',
  initialState,
  reducers: {
    setSelectedChild: (state, action) => {
      state.selectedChild = action.payload;
    },
    clearSelectedChild: (state) => {
      state.selectedChild = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetChildState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch children
      .addCase(fetchChildren.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChildren.fulfilled, (state, action) => {
        state.loading = false;
        state.children = action.payload;
      })
      .addCase(fetchChildren.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create child
      .addCase(createChild.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(createChild.fulfilled, (state, action) => {
        state.createLoading = false;
        state.children.push(action.payload);
      })
      .addCase(createChild.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.payload;
      })

      // Update child
      .addCase(updateChild.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(updateChild.fulfilled, (state, action) => {
        state.updateLoading = false;
        const index = state.children.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.children[index] = action.payload;
        }
        if (state.selectedChild?._id === action.payload._id) {
          state.selectedChild = action.payload;
        }
      })
      .addCase(updateChild.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload;
      })

      // Delete child
      .addCase(deleteChild.pending, (state) => {
        state.deleteLoading = true;
        state.error = null;
      })
      .addCase(deleteChild.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.children = state.children.filter((c) => c._id !== action.payload);
        if (state.selectedChild?._id === action.payload) {
          state.selectedChild = null;
        }
      })
      .addCase(deleteChild.rejected, (state, action) => {
        state.deleteLoading = false;
        state.error = action.payload;
      })

      // Fetch child by ID
      .addCase(fetchChildById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChildById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedChild = action.payload;
      })
      .addCase(fetchChildById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const {
  setSelectedChild,
  clearSelectedChild,
  clearError,
  resetChildState,
} = childSlice.actions;

// Export selectors
export const selectChildren = (state) => state.child.children;
export const selectSelectedChild = (state) => state.child.selectedChild;
export const selectChildLoading = (state) => state.child.loading;
export const selectChildError = (state) => state.child.error;

// Export reducer
export default childSlice.reducer;
