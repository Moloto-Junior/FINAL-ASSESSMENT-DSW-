import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Image } from 'react-native';
import axios from 'axios';

export default function DealsScreen() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const response = await axios.get('https://fakestoreapi.com/products?limit=6');
      setDeals(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Deals fetch error:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Special Deals</Text>
      <FlatList
        data={deals}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.dealCard}>
            <Image source={{ uri: item.image }} style={styles.dealImage} />
            <View style={styles.dealInfo}>
              <Text style={styles.dealTitle}>{item.title}</Text>
              <Text style={styles.dealPrice}>${item.price}</Text>
            </View>
          </View>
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
    paddingTop: 60
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    padding: 20
  },
  list: {
    paddingHorizontal: 20
  },
  dealCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: 'row'
  },
  dealImage: {
    width: 100,
    height: 100,
    resizeMode: 'contain'
  },
  dealInfo: {
    flex: 1,
    padding: 15,
    justifyContent: 'center'
  },
  dealTitle: {
    fontSize: 16,
    marginBottom: 8
  },
  dealPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF'
  }
});
