import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const QuizQuestion = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  showFeedback = false,
  correctAnswer,
}) => {
  const getOptionStyle = (optionId) => {
    if (!showFeedback) {
      return selectedAnswer === optionId
        ? styles.optionSelected
        : styles.option;
    }

    // Show feedback
    if (optionId === correctAnswer) {
      return styles.optionCorrect;
    }
    if (optionId === selectedAnswer && selectedAnswer !== correctAnswer) {
      return styles.optionIncorrect;
    }
    return styles.optionDisabled;
  };

  const getOptionIcon = (optionId) => {
    if (!showFeedback) {
      return selectedAnswer === optionId ? 'check-circle' : 'circle-outline';
    }

    if (optionId === correctAnswer) {
      return 'check-circle';
    }
    if (optionId === selectedAnswer && selectedAnswer !== correctAnswer) {
      return 'close-circle';
    }
    return 'circle-outline';
  };

  const getOptionIconColor = (optionId) => {
    if (!showFeedback) {
      return selectedAnswer === optionId ? '#6C63FF' : '#DFE6E9';
    }

    if (optionId === correctAnswer) {
      return '#51CF66';
    }
    if (optionId === selectedAnswer && selectedAnswer !== correctAnswer) {
      return '#FF6B6B';
    }
    return '#DFE6E9';
  };

  return (
    <View style={styles.container}>
      {/* Question */}
      <Card elevation="medium" padding="large" style={styles.questionCard}>
        {question.imageUrl && (
          <Image
            source={{ uri: question.imageUrl }}
            style={styles.questionImage}
            resizeMode="contain"
          />
        )}
        <Text style={styles.questionText}>{question.questionText}</Text>
      </Card>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {question.options.map((option) => (
          <TouchableOpacity
            key={option.optionId}
            onPress={() => !showFeedback && onSelectAnswer(option.optionId)}
            disabled={showFeedback}
            activeOpacity={0.7}
          >
            <Card
              elevation="small"
              padding="medium"
              style={getOptionStyle(option.optionId)}
            >
              <View style={styles.optionContent}>
                <View style={styles.optionLeft}>
                  {option.imageUrl && (
                    <Image
                      source={{ uri: option.imageUrl }}
                      style={styles.optionImage}
                      resizeMode="cover"
                    />
                  )}
                  <Text
                    style={[
                      styles.optionText,
                      selectedAnswer === option.optionId &&
                        styles.optionTextSelected,
                    ]}
                  >
                    {option.text}
                  </Text>
                </View>
                <Icon
                  name={getOptionIcon(option.optionId)}
                  size={28}
                  color={getOptionIconColor(option.optionId)}
                />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {/* Feedback */}
      {showFeedback && (
        <Card
          elevation="medium"
          padding="medium"
          style={
            selectedAnswer === correctAnswer
              ? styles.feedbackCorrect
              : styles.feedbackIncorrect
          }
        >
          <View style={styles.feedbackContent}>
            <Icon
              name={
                selectedAnswer === correctAnswer
                  ? 'check-circle'
                  : 'close-circle'
              }
              size={32}
              color="#FFFFFF"
              style={styles.feedbackIcon}
            />
            <View style={styles.feedbackTextContainer}>
              <Text style={styles.feedbackTitle}>
                {selectedAnswer === correctAnswer ? 'Correct!' : 'Oops!'}
              </Text>
              <Text style={styles.feedbackText}>
                {question.explanation || 
                  (selectedAnswer === correctAnswer
                    ? 'Great job!'
                    : 'Not quite right.')}
              </Text>
            </View>
          </View>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  questionCard: {
    marginBottom: 24,
  },
  questionImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  questionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    lineHeight: 28,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  option: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#6C63FF',
    backgroundColor: '#F5F4FF',
  },
  optionCorrect: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#51CF66',
    backgroundColor: '#F1FCF3',
  },
  optionIncorrect: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF1F0',
  },
  optionDisabled: {
    marginBottom: 12,
    opacity: 0.6,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  optionText: {
    fontSize: 16,
    color: '#2D3436',
    flex: 1,
  },
  optionTextSelected: {
    fontWeight: '600',
    color: '#6C63FF',
  },
  feedbackCorrect: {
    backgroundColor: '#51CF66',
    marginTop: 12,
  },
  feedbackIncorrect: {
    backgroundColor: '#FF6B6B',
    marginTop: 12,
  },
  feedbackContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedbackIcon: {
    marginRight: 12,
  },
  feedbackTextContainer: {
    flex: 1,
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  feedbackText: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.95,
  },
});

QuizQuestion.propTypes = {
  question: PropTypes.shape({
    questionId: PropTypes.string,
    questionText: PropTypes.string.isRequired,
    imageUrl: PropTypes.string,
    options: PropTypes.arrayOf(
      PropTypes.shape({
        optionId: PropTypes.string.isRequired,
        text: PropTypes.string.isRequired,
        imageUrl: PropTypes.string,
      })
    ).isRequired,
    explanation: PropTypes.string,
  }).isRequired,
  selectedAnswer: PropTypes.string,
  onSelectAnswer: PropTypes.func.isRequired,
  showFeedback: PropTypes.bool,
  correctAnswer: PropTypes.string,
};

export default QuizQuestion;
