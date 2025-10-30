const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true
  },
  
  questions: [{
    questionId: {
      type: String,
      required: true
    },
    questionText: {
      type: String,
      required: true
    },
    questionType: {
      type: String,
      required: true,
      enum: ['multiple-choice', 'matching', 'true-false']
    },
    
    // For multiple choice questions
    options: [{
      optionId: String,
      text: String,
      isCorrect: Boolean
    }],
    
    // For matching questions
    pairs: [{
      left: String,
      right: String
    }],
    
    // Media
    imageUrl: String,
    audioUrl: String,
    
    points: {
      type: Number,
      default: 10
    },
    explanation: {
      type: String
    }
  }],
  
  passingScore: {
    type: Number,
    default: 70,
    min: 0,
    max: 100
  },
  totalPoints: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

// Indexes
quizSchema.index({ videoId: 1 });

// Virtual for question count
quizSchema.virtual('questionCount').get(function() {
  return this.questions.length;
});

// Method to calculate total points
quizSchema.methods.calculateTotalPoints = function() {
  return this.questions.reduce((sum, q) => sum + q.points, 0);
};

// Method to grade quiz answers
quizSchema.methods.gradeQuiz = function(answers) {
  let earnedPoints = 0;
  let correctAnswers = 0;
  
  const gradedAnswers = this.questions.map(question => {
    const userAnswer = answers.find(a => a.questionId === question.questionId);
    
    if (!userAnswer) {
      return {
        questionId: question.questionId,
        isCorrect: false,
        pointsEarned: 0
      };
    }
    
    let isCorrect = false;
    
    if (question.questionType === 'multiple-choice') {
      const correctOption = question.options.find(o => o.isCorrect);
      isCorrect = userAnswer.selectedAnswer === correctOption?.optionId;
    } else if (question.questionType === 'true-false') {
      const correctOption = question.options.find(o => o.isCorrect);
      isCorrect = userAnswer.selectedAnswer === correctOption?.text;
    } else if (question.questionType === 'matching') {
      // Simplified matching logic
      isCorrect = true; // Implement proper matching logic
    }
    
    if (isCorrect) {
      earnedPoints += question.points;
      correctAnswers++;
    }
    
    return {
      questionId: question.questionId,
      selectedAnswer: userAnswer.selectedAnswer,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0
    };
  });
  
  const percentage = (earnedPoints / this.totalPoints) * 100;
  const passed = percentage >= this.passingScore;
  
  return {
    answers: gradedAnswers,
    totalQuestions: this.questions.length,
    correctAnswers,
    totalPoints: this.totalPoints,
    earnedPoints,
    percentage: Math.round(percentage),
    passed
  };
};

// Pre-save hook to calculate total points
quizSchema.pre('save', function(next) {
  this.totalPoints = this.calculateTotalPoints();
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
