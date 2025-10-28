import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { quizAPI } from '../../services/api';

// Async thunks
export const fetchQuiz = createAsyncThunk(
  'quiz/fetchQuiz',
  async (quizId, { rejectWithValue }) => {
    try {
      const response = await quizAPI.getQuiz(quizId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quiz');
    }
  }
);

export const submitQuiz = createAsyncThunk(
  'quiz/submitQuiz',
  async (quizSubmission, { rejectWithValue }) => {
    try {
      const response = await quizAPI.submitQuiz(quizSubmission);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit quiz');
    }
  }
);

export const fetchQuizResults = createAsyncThunk(
  'quiz/fetchQuizResults',
  async (childId, { rejectWithValue }) => {
    try {
      const response = await quizAPI.getQuizResults(childId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quiz results');
    }
  }
);

// Initial state
const initialState = {
  currentQuiz: null,
  quizResults: [],
  currentAnswers: {},
  currentQuestionIndex: 0,
  quizResult: null,
  loading: false,
  submitLoading: false,
  error: null,
  isQuizStarted: false,
  isQuizCompleted: false,
};

// Slice
const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    startQuiz: (state, action) => {
      state.currentQuiz = action.payload;
      state.isQuizStarted = true;
      state.isQuizCompleted = false;
      state.currentAnswers = {};
      state.currentQuestionIndex = 0;
      state.quizResult = null;
    },
    answerQuestion: (state, action) => {
      const { questionId, answer } = action.payload;
      state.currentAnswers[questionId] = answer;
    },
    nextQuestion: (state) => {
      if (state.currentQuiz && state.currentQuestionIndex < state.currentQuiz.questions.length - 1) {
        state.currentQuestionIndex += 1;
      }
    },
    previousQuestion: (state) => {
      if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex -= 1;
      }
    },
    goToQuestion: (state, action) => {
      const index = action.payload;
      if (state.currentQuiz && index >= 0 && index < state.currentQuiz.questions.length) {
        state.currentQuestionIndex = index;
      }
    },
    completeQuiz: (state) => {
      state.isQuizCompleted = true;
    },
    resetQuiz: (state) => {
      state.currentQuiz = null;
      state.currentAnswers = {};
      state.currentQuestionIndex = 0;
      state.quizResult = null;
      state.isQuizStarted = false;
      state.isQuizCompleted = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetQuizState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch quiz
      .addCase(fetchQuiz.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuiz.fulfilled, (state, action) => {
        state.loading = false;
        state.currentQuiz = action.payload;
      })
      .addCase(fetchQuiz.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Submit quiz
      .addCase(submitQuiz.pending, (state) => {
        state.submitLoading = true;
        state.error = null;
      })
      .addCase(submitQuiz.fulfilled, (state, action) => {
        state.submitLoading = false;
        state.quizResult = action.payload;
        state.isQuizCompleted = true;
        state.quizResults.unshift(action.payload);
      })
      .addCase(submitQuiz.rejected, (state, action) => {
        state.submitLoading = false;
        state.error = action.payload;
      })

      // Fetch quiz results
      .addCase(fetchQuizResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuizResults.fulfilled, (state, action) => {
        state.loading = false;
        state.quizResults = action.payload;
      })
      .addCase(fetchQuizResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const {
  startQuiz,
  answerQuestion,
  nextQuestion,
  previousQuestion,
  goToQuestion,
  completeQuiz,
  resetQuiz,
  clearError,
  resetQuizState,
} = quizSlice.actions;

// Export selectors
export const selectCurrentQuiz = (state) => state.quiz.currentQuiz;
export const selectCurrentAnswers = (state) => state.quiz.currentAnswers;
export const selectCurrentQuestionIndex = (state) => state.quiz.currentQuestionIndex;
export const selectCurrentQuestion = (state) => {
  if (!state.quiz.currentQuiz || state.quiz.currentQuestionIndex < 0) {
    return null;
  }
  return state.quiz.currentQuiz.questions[state.quiz.currentQuestionIndex];
};
export const selectQuizResult = (state) => state.quiz.quizResult;
export const selectQuizResults = (state) => state.quiz.quizResults;
export const selectQuizLoading = (state) => state.quiz.loading;
export const selectQuizSubmitLoading = (state) => state.quiz.submitLoading;
export const selectQuizError = (state) => state.quiz.error;
export const selectIsQuizStarted = (state) => state.quiz.isQuizStarted;
export const selectIsQuizCompleted = (state) => state.quiz.isQuizCompleted;
export const selectQuizProgress = (state) => {
  if (!state.quiz.currentQuiz) return 0;
  const totalQuestions = state.quiz.currentQuiz.questions.length;
  const answeredQuestions = Object.keys(state.quiz.currentAnswers).length;
  return (answeredQuestions / totalQuestions) * 100;
};

// Export reducer
export default quizSlice.reducer;
