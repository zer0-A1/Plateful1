import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { mealAPI } from '../../services/api';

// Async thunks
export const logMeal = createAsyncThunk(
  'meal/logMeal',
  async (mealData, { rejectWithValue }) => {
    try {
      const response = await mealAPI.logMeal(mealData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to log meal');
    }
  }
);

export const fetchMealsByChild = createAsyncThunk(
  'meal/fetchMealsByChild',
  async (childId, { rejectWithValue }) => {
    try {
      const response = await mealAPI.getMealsByChild(childId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch meals');
    }
  }
);

export const fetchMealById = createAsyncThunk(
  'meal/fetchMealById',
  async (mealId, { rejectWithValue }) => {
    try {
      const response = await mealAPI.getMealById(mealId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch meal');
    }
  }
);

export const updateMealConsumption = createAsyncThunk(
  'meal/updateMealConsumption',
  async ({ mealId, consumptionData }, { rejectWithValue }) => {
    try {
      const response = await mealAPI.updateMealConsumption(mealId, consumptionData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update consumption');
    }
  }
);

// Initial state
const initialState = {
  meals: [],
  currentMeal: null,
  triggeredVideos: [],
  loading: false,
  submitLoading: false,
  error: null,
  lastLoggedMeal: null,
};

// Slice
const mealSlice = createSlice({
  name: 'meal',
  initialState,
  reducers: {
    clearCurrentMeal: (state) => {
      state.currentMeal = null;
    },
    clearTriggeredVideos: (state) => {
      state.triggeredVideos = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    setCurrentMeal: (state, action) => {
      state.currentMeal = action.payload;
    },
    resetMealState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Log meal
      .addCase(logMeal.pending, (state) => {
        state.submitLoading = true;
        state.error = null;
      })
      .addCase(logMeal.fulfilled, (state, action) => {
        state.submitLoading = false;
        state.meals.unshift(action.payload.meal);
        state.lastLoggedMeal = action.payload.meal;
        state.triggeredVideos = action.payload.triggeredVideos || [];
      })
      .addCase(logMeal.rejected, (state, action) => {
        state.submitLoading = false;
        state.error = action.payload;
      })

      // Fetch meals by child
      .addCase(fetchMealsByChild.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMealsByChild.fulfilled, (state, action) => {
        state.loading = false;
        state.meals = action.payload;
      })
      .addCase(fetchMealsByChild.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch meal by ID
      .addCase(fetchMealById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMealById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentMeal = action.payload;
      })
      .addCase(fetchMealById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update meal consumption
      .addCase(updateMealConsumption.pending, (state) => {
        state.submitLoading = true;
        state.error = null;
      })
      .addCase(updateMealConsumption.fulfilled, (state, action) => {
        state.submitLoading = false;
        const index = state.meals.findIndex((m) => m._id === action.payload._id);
        if (index !== -1) {
          state.meals[index] = action.payload;
        }
        if (state.currentMeal?._id === action.payload._id) {
          state.currentMeal = action.payload;
        }
      })
      .addCase(updateMealConsumption.rejected, (state, action) => {
        state.submitLoading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const {
  clearCurrentMeal,
  clearTriggeredVideos,
  clearError,
  setCurrentMeal,
  resetMealState,
} = mealSlice.actions;

// Export selectors
export const selectMeals = (state) => state.meal.meals;
export const selectCurrentMeal = (state) => state.meal.currentMeal;
export const selectTriggeredVideos = (state) => state.meal.triggeredVideos;
export const selectMealLoading = (state) => state.meal.loading;
export const selectMealSubmitLoading = (state) => state.meal.submitLoading;
export const selectMealError = (state) => state.meal.error;
export const selectLastLoggedMeal = (state) => state.meal.lastLoggedMeal;

// Export reducer
export default mealSlice.reducer;
