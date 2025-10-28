import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const VideoCard = ({ video, onPress, showProgress = false, progress = 0 }) => {
  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return '#51CF66';
      case 'intermediate':
        return '#FFD93D';
      case 'advanced':
        return '#FF6B6B';
      default:
        return '#636E72';
    }
  };

  return (
    <Card
      onPress={onPress}
      elevation="medium"
      padding="none"
      style={styles.container}
    >
      {/* Thumbnail */}
      <View style={styles.thumbnailContainer}>
        {video.thumbnailUrl ? (
          <Image
            source={{ uri: video.thumbnailUrl }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumbnail, styles.placeholderThumbnail]}>
            <Icon name="play-circle-outline" size={60} color="#FFFFFF" />
          </View>
        )}

        {/* Play button overlay */}
        <View style={styles.playOverlay}>
          <View style={styles.playButton}>
            <Icon name="play" size={32} color="#FFFFFF" />
          </View>
        </View>

        {/* Duration badge */}
        <View style={styles.durationBadge}>
          <Icon name="clock-outline" size={14} color="#FFFFFF" />
          <Text style={styles.durationText}>
            {formatDuration(video.duration)}
          </Text>
        </View>

        {/* Progress bar */}
        {showProgress && progress > 0 && (
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
        )}
      </View>

      {/* Video info */}
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>

        {video.description && (
          <Text style={styles.description} numberOfLines={2}>
            {video.description}
          </Text>
        )}

        {/* Metadata */}
        <View style={styles.metadata}>
          {video.difficulty && (
            <View style={styles.badge}>
              <Icon
                name="signal"
                size={14}
                color={getDifficultyColor(video.difficulty)}
              />
              <Text
                style={[
                  styles.badgeText,
                  { color: getDifficultyColor(video.difficulty) },
                ]}
              >
                {video.difficulty}
              </Text>
            </View>
          )}

          {video.ageRange && (
            <View style={styles.badge}>
              <Icon name="account-child" size={14} color="#636E72" />
              <Text style={styles.badgeText}>
                {video.ageRange.min}-{video.ageRange.max} mos
              </Text>
            </View>
          )}
        </View>

        {/* Food tags */}
        {video.foodTags && Object.keys(video.foodTags).length > 0 && (
          <View style={styles.foodTagsContainer}>
            {Object.keys(video.foodTags)
              .slice(0, 3)
              .map((group, index) => (
                <View key={index} style={styles.foodTag}>
                  <Text style={styles.foodTagText}>{group}</Text>
                </View>
              ))}
          </View>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    overflow: 'hidden',
  },
  thumbnailContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    backgroundColor: '#2D3436',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  placeholderThumbnail: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6C63FF',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(108, 99, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#6C63FF',
  },
  infoContainer: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 12,
  },
  metadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 12,
    color: '#636E72',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  foodTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  foodTag: {
    backgroundColor: '#E3E6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  foodTagText: {
    fontSize: 11,
    color: '#6C63FF',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

VideoCard.propTypes = {
  video: PropTypes.shape({
    _id: PropTypes.string,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    thumbnailUrl: PropTypes.string,
    duration: PropTypes.number,
    difficulty: PropTypes.string,
    ageRange: PropTypes.object,
    foodTags: PropTypes.object,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
  showProgress: PropTypes.bool,
  progress: PropTypes.number,
};

export default VideoCard;
