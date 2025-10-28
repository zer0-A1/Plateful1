import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  Button,
  Card,
  LoadingSpinner,
  VideoCard,
} from '../../components';
import { videoAPI, quizAPI } from '../../services/api';

const { width } = Dimensions.get('window');

const VideoPlayerScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [relatedQuiz, setRelatedQuiz] = useState(null);
  const [watchedVideos, setWatchedVideos] = useState([]);
  const [playlist, setPlaylist] = useState([]);

  useEffect(() => {
    initializePlayer();
  }, [route.params]);

  const initializePlayer = () => {
    // Get video or playlist from params
    const { video, videos } = route.params || {};
    
    if (video) {
      playVideo(video);
    } else if (videos && videos.length > 0) {
      setPlaylist(videos);
      playVideo(videos[0]);
    }
  };

  const playVideo = async (video) => {
    setCurrentVideo(video);
    
    // Load related quiz if exists
    if (video.relatedQuiz) {
      try {
        const quizResponse = await quizAPI.getQuiz(video.relatedQuiz);
        setRelatedQuiz(quizResponse.data);
      } catch (error) {
        console.error('Error loading quiz:', error);
      }
    }
  };

  const handleVideoComplete = async () => {
    if (!currentVideo) return;

    try {
      setLoading(true);
      
      // Record watch history
      await videoAPI.recordWatchHistory({
        videoId: currentVideo._id,
        duration: currentVideo.duration,
        completed: true,
      });

      // Add to watched list
      setWatchedVideos([...watchedVideos, currentVideo._id]);

      // Check if quiz is available
      if (relatedQuiz) {
        Alert.alert(
          '🎮 Quiz Time!',
          'You finished the video! Want to take a quick quiz to earn stickers?',
          [
            {
              text: 'Later',
              style: 'cancel',
              onPress: handlePlayNext,
            },
            {
              text: 'Play Quiz! 🌟',
              onPress: () => launchQuiz(),
            },
          ]
        );
      } else {
        handlePlayNext();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to record video completion');
    } finally {
      setLoading(false);
    }
  };

  const launchQuiz = () => {
    if (!relatedQuiz) return;
    
    navigation.navigate('QuizGame', {
      quiz: relatedQuiz,
      onComplete: handleQuizComplete,
    });
  };

  const handleQuizComplete = (result) => {
    // Show quiz results
    Alert.alert(
      'Great Job! 🎉',
      `You earned ${result.stickersEarned} sticker${result.stickersEarned !== 1 ? 's' : ''}!`,
      [
        {
          text: 'Continue',
          onPress: handlePlayNext,
        },
      ]
    );
  };

  const handlePlayNext = () => {
    const currentIndex = playlist.findIndex((v) => v._id === currentVideo._id);
    
    if (currentIndex < playlist.length - 1) {
      playVideo(playlist[currentIndex + 1]);
    } else {
      Alert.alert(
        'Playlist Complete! 🎉',
        'You watched all the videos!',
        [
          {
            text: 'Back to Home',
            onPress: () => navigation.navigate('ChildDashboard'),
          },
        ]
      );
    }
  };

  const getYouTubeEmbedUrl = (url) => {
    // Extract video ID from YouTube URL
    const videoId = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  };

  if (!currentVideo) {
    return (
      <View style={styles.container}>
        <Text style={styles.noVideoText}>No video selected</Text>
        <Button
          title="Back"
          onPress={() => navigation.goBack()}
          variant="primary"
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Video Player */}
      <View style={styles.playerContainer}>
        <WebView
          source={{ uri: getYouTubeEmbedUrl(currentVideo.url) }}
          style={styles.player}
          allowsFullscreenVideo
          onLoadEnd={() => console.log('Video loaded')}
        />
      </View>

      {/* Video Info */}
      <Card elevation="medium" padding="large">
        <Text style={styles.videoTitle}>{currentVideo.title}</Text>
        {currentVideo.description && (
          <Text style={styles.videoDescription}>{currentVideo.description}</Text>
        )}

        {/* Video Meta */}
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Icon name="clock-outline" size={16} color="#636E72" />
            <Text style={styles.metaText}>
              {Math.floor(currentVideo.duration / 60)}:{(currentVideo.duration % 60).toString().padStart(2, '0')}
            </Text>
          </View>

          {currentVideo.difficulty && (
            <View style={styles.metaItem}>
              <Icon name="signal" size={16} color="#636E72" />
              <Text style={styles.metaText}>{currentVideo.difficulty}</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Finished Watching"
            onPress={handleVideoComplete}
            variant="primary"
            size="large"
            icon="check"
            fullWidth
            loading={loading}
          />

          {relatedQuiz && (
            <Button
              title="Play Quiz"
              onPress={launchQuiz}
              variant="success"
              size="large"
              icon="puzzle"
              fullWidth
              style={styles.quizButton}
            />
          )}
        </View>
      </Card>

      {/* Up Next */}
      {playlist.length > 1 && (
        <View style={styles.playlistSection}>
          <Text style={styles.sectionTitle}>Up Next in Playlist</Text>
          {playlist
            .filter((v) => v._id !== currentVideo._id && !watchedVideos.includes(v._id))
            .slice(0, 3)
            .map((video) => (
              <VideoCard
                key={video._id}
                video={video}
                onPress={() => playVideo(video)}
              />
            ))}
        </View>
      )}

      {/* Quiz Info Card */}
      {relatedQuiz && (
        <Card elevation="medium" padding="large" style={styles.quizInfoCard}>
          <View style={styles.quizInfoHeader}>
            <Icon name="puzzle" size={32} color="#51CF66" />
            <View style={styles.quizInfoText}>
              <Text style={styles.quizInfoTitle}>Quiz Available!</Text>
              <Text style={styles.quizInfoSubtitle}>
                Test your knowledge and earn stickers
              </Text>
            </View>
          </View>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  playerContainer: {
    width: width,
    height: width * 9 / 16, // 16:9 aspect ratio
    backgroundColor: '#000000',
  },
  player: {
    flex: 1,
  },
  videoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    fontSize: 12,
    color: '#636E72',
    marginLeft: 6,
    textTransform: 'capitalize',
  },
  actions: {
    marginTop: 8,
  },
  quizButton: {
    marginTop: 12,
  },
  playlistSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
  },
  quizInfoCard: {
    backgroundColor: '#F1FCF3',
    marginHorizontal: 20,
    marginTop: 12,
  },
  quizInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quizInfoText: {
    marginLeft: 16,
    flex: 1,
  },
  quizInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#51CF66',
    marginBottom: 4,
  },
  quizInfoSubtitle: {
    fontSize: 14,
    color: '#636E72',
  },
  noVideoText: {
    fontSize: 16,
    color: '#636E72',
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default VideoPlayerScreen;
