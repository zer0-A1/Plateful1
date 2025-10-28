import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const ChildSelector = ({ children, selectedChild, onSelect, label }) => {
  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const renderChild = ({ item }) => {
    const isSelected = selectedChild && selectedChild._id === item._id;

    return (
      <TouchableOpacity
        onPress={() => onSelect(item)}
        activeOpacity={0.7}
        style={styles.childWrapper}
      >
        <Card
          style={[
            styles.childCard,
            isSelected && styles.selectedCard,
          ]}
          elevation="small"
          padding="small"
        >
          <View style={styles.childContent}>
            <View
              style={[
                styles.avatar,
                isSelected && styles.selectedAvatar,
              ]}
            >
              <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
            </View>
            <Text style={[styles.childName, isSelected && styles.selectedText]}>
              {item.name}
            </Text>
          </View>
          {isSelected && (
            <Icon name="check-circle" size={20} color="#51CF66" />
          )}
        </Card>
      </TouchableOpacity>
    );
  };

  if (!children || children.length === 0) {
    return (
      <Card elevation="small" padding="medium" style={styles.emptyCard}>
        <Icon name="account-child" size={40} color="#DFE6E9" />
        <Text style={styles.emptyText}>No children added yet</Text>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <FlatList
        data={children}
        renderItem={renderChild}
        keyExtractor={(item) => item._id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  listContent: {
    paddingVertical: 4,
  },
  childWrapper: {
    marginRight: 12,
  },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 120,
  },
  selectedCard: {
    borderColor: '#51CF66',
    backgroundColor: '#F1FCF3',
  },
  childContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectedAvatar: {
    backgroundColor: '#51CF66',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  childName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
  },
  selectedText: {
    color: '#51CF66',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    color: '#636E72',
    marginTop: 8,
  },
});

ChildSelector.propTypes = {
  children: PropTypes.array.isRequired,
  selectedChild: PropTypes.object,
  onSelect: PropTypes.func.isRequired,
  label: PropTypes.string,
};

export default ChildSelector;
