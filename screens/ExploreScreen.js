import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import HotelCard from '../components/HotelCard';

export default function ExploreScreen({ navigation }) {
  const [sortBy, setSortBy] = useState('none');
  const [hotels, setHotels] = useState([
    {
      id: '1',
      name: 'Luxury Beach Resort',
      location: 'Maldives',
      rating: 4.8,
      price: 350,
      image: require('../assets/images/hotel1.png')
    },
    {
      id: '2',
      name: 'Mountain View Hotel',
      location: 'Switzerland',
      rating: 4.5,
      price: 250,
      image: require('../assets/images/hotel2.png')
    },
    {
      id: '3',
      name: 'City Center Hotel',
      location: 'New York',
      rating: 4.2,
      price: 180,
      image: require('../assets/images/hotel3.png')
    }
  ]);

  const sortHotels = (type) => {
    let sorted = [...hotels];
    if (type === 'price') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (type === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    setHotels(sorted);
    setSortBy(type);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore Hotels</Text>
      <View style={styles.sortContainer}>
        <TouchableOpacity
          style={[styles.sortButton, sortBy === 'price' && styles.activeSort]}
          onPress={() => sortHotels('price')}
        >
          <Text style={styles.sortText}>Sort by Price</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sortButton, sortBy === 'rating' && styles.activeSort]}
          onPress={() => sortHotels('rating')}
        >
          <Text style={styles.sortText}>Sort by Rating</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={hotels}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HotelCard hotel={item} onPress={() => navigation.navigate('HotelDetails', { hotel: item })} />
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    padding: 20
  },
  sortContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 10
  },
  sortButton: {
    padding: 10,
    backgroundColor: '#ddd',
    borderRadius: 8,
    marginRight: 10
  },
  activeSort: {
    backgroundColor: '#007AFF'
  },
  sortText: {
    fontSize: 14
  },
  list: {
    paddingHorizontal: 20
  }
});
