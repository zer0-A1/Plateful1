import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  Card,
  LoadingSpinner,
  EmptyState,
  VideoCard,
} from '../../components';
import { videoAPI } from '../../services/api';

const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'view-grid' },
  { id: 'protein', name: 'Protein', icon: 'food-drumstick' },
  { id: 'vegetables', name: 'Veggies', icon: 'food-carrot' },
  { id: 'fruit', name: 'Fruits', icon: 'food-apple' },
  { id: 'dairy', name: 'Dairy', icon: 'cup' },
];

const ContentLibraryScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadVideos();
  }, []);

  useEffect(() => {
    filterVideos();
  }, [searchQuery, selectedCategory, videos]);

  const loadVideos = async () => {
    try {
      setLoading(true);
      const response = await videoAPI.getVideos();
      setVideos(response.data);
      setFilteredVideos(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  const filterVideos = () => {
    let filtered = [...videos];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((video) =>
        video.foodTags && Object.keys(video.foodTags).includes(selectedCategory)
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (video) =>
          video.title.toLowerCase().includes(query) ||
          video.description?.toLowerCase().includes(query)
      );
    }

    setFilteredVideos(filtered);
  };

  const handleVideoPress = (video) => {
    navigation.navigate('VideoPlayer', { video });
  };

  const renderCategoryButton = (category) => (
    <TouchableOpacity
      key={category.id}
      style={[
        styles.categoryButton,
        selectedCategory === category.id && styles.categoryButtonActive,
      ]}
      onPress={() => setSelectedCategory(category.id)}
      activeOpacity={0.7}
    >
      <Icon
        name={category.icon}
        size={24}
        color={selectedCategory === category.id ? '#6C63FF' : '#636E72'}
      />
      <Text
        style={[
          styles.categoryText,
          selectedCategory === category.id && styles.categoryTextActive,
        ]}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading videos..." />;
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="magnify" size={24} color="#636E72" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search videos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#B2BEC3"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="close-circle" size={24} color="#636E72" />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map(renderCategoryButton)}
        </ScrollView>
      </View>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsText}>
          {filteredVideos.length} video{filteredVideos.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {/* Video List */}
      {filteredVideos.length === 0 ? (
        <EmptyState
          icon="video-off"
          title="No videos found"
          message={
            searchQuery
              ? 'Try searching for something else'
              : 'No videos available in this category'
          }
        />
      ) : (
        <FlatList
          data={filteredVideos}
          renderItem={({ item }) => (
            <VideoCard video={item} onPress={() => handleVideoPress(item)} />
          )}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.videoList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DFE6E9',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#2D3436',
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoriesContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DFE6E9',
  },
  categoryButtonActive: {
    backgroundColor: '#F5F4FF',
    borderColor: '#6C63FF',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636E72',
    marginLeft: 8,
  },
  categoryTextActive: {
    color: '#6C63FF',
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 14,
    color: '#636E72',
  },
  videoList: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});

export default ContentLibraryScreen;
