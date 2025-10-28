import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { videoAPI } from '../../services/api';

// Async thunks
export const fetchVideos = createAsyncThunk(
  'video/fetchVideos',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getVideos(filters);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch videos');
    }
  }
);

export const fetchVideoById = createAsyncThunk(
  'video/fetchVideoById',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getVideoById(videoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch video');
    }
  }
);

export const fetchWatchHistory = createAsyncThunk(
  'video/fetchWatchHistory',
  async (childId, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getWatchHistory(childId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch watch history');
    }
  }
);

export const recordWatchHistory = createAsyncThunk(
  'video/recordWatchHistory',
  async (watchData, { rejectWithValue }) => {
    try {
      const response = await videoAPI.recordWatchHistory(watchData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to record watch history');
    }
  }
);

// Initial state
const initialState = {
  videos: [],
  currentVideo: null,
  watchHistory: [],
  playlist: [],
  loading: false,
  recordingLoading: false,
  error: null,
  filters: {
    foodGroups: [],
    ageRange: null,
    difficulty: null,
  },
};

// Slice
const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    setCurrentVideo: (state, action) => {
      state.currentVideo = action.payload;
    },
    clearCurrentVideo: (state) => {
      state.currentVideo = null;
    },
    setPlaylist: (state, action) => {
      state.playlist = action.payload;
    },
    clearPlaylist: (state) => {
      state.playlist = [];
    },
    addToPlaylist: (state, action) => {
      if (!state.playlist.find((v) => v._id === action.payload._id)) {
        state.playlist.push(action.payload);
      }
    },
    removeFromPlaylist: (state, action) => {
      state.playlist = state.playlist.filter((v) => v._id !== action.payload);
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetVideoState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch videos
      .addCase(fetchVideos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.videos = action.payload;
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch video by ID
      .addCase(fetchVideoById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVideoById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentVideo = action.payload;
      })
      .addCase(fetchVideoById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch watch history
      .addCase(fetchWatchHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWatchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.watchHistory = action.payload;
      })
      .addCase(fetchWatchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Record watch history
      .addCase(recordWatchHistory.pending, (state) => {
        state.recordingLoading = true;
        state.error = null;
      })
      .addCase(recordWatchHistory.fulfilled, (state, action) => {
        state.recordingLoading = false;
        state.watchHistory.unshift(action.payload);
      })
      .addCase(recordWatchHistory.rejected, (state, action) => {
        state.recordingLoading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const {
  setCurrentVideo,
  clearCurrentVideo,
  setPlaylist,
  clearPlaylist,
  addToPlaylist,
  removeFromPlaylist,
  setFilters,
  clearFilters,
  clearError,
  resetVideoState,
} = videoSlice.actions;

// Export selectors
export const selectVideos = (state) => state.video.videos;
export const selectCurrentVideo = (state) => state.video.currentVideo;
export const selectWatchHistory = (state) => state.video.watchHistory;
export const selectPlaylist = (state) => state.video.playlist;
export const selectVideoLoading = (state) => state.video.loading;
export const selectVideoFilters = (state) => state.video.filters;
export const selectVideoError = (state) => state.video.error;

// Export reducer
export default videoSlice.reducer;
