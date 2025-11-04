import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, TextInput, Modal, Alert } from 'react-native';
import { auth, db } from '../firebase.config';
import axios from 'axios';

export default function HotelDetailsScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [reviews, setReviews] = useState([
    { id: '1', user: 'John Doe', rating: 5, text: 'Amazing experience!' },
    { id: '2', user: 'Jane Smith', rating: 4, text: 'Great location and service' }
  ]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    fetchWeather();
    loadReviews();
  }, []);

  const fetchWeather = async () => {
    try {
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${hotel.location}&appid=YOUR_API_KEY&units=metric`
      );
      setWeather(response.data);
    } catch (error) {
      console.log('Weather fetch error:', error);
    }
  };

  const loadReviews = async () => {
    try {
      const snapshot = await db.collection('reviews').where('hotelId', '==', hotel.id).get();
      const fetchedReviews = [];
      snapshot.forEach((doc) => {
        fetchedReviews.push({ id: doc.id, ...doc.data() });
      });
      setReviews([...reviews, ...fetchedReviews]);
    } catch (error) {
      console.log('Review fetch error:', error);
    }
  };

  const handleAddReview = async () => {
    if (!newReview) {
      Alert.alert('Error', 'Please write a review');
      return;
    }

    try {
      await db.collection('reviews').add({
        hotelId: hotel.id,
        userId: auth.currentUser.uid,
        user: auth.currentUser.email,
        rating: newRating,
        text: newReview,
        createdAt: new Date().toISOString()
      });
      setReviews([{ id: Date.now().toString(), user: auth.currentUser.email, rating: newRating, text: newReview }, ...reviews]);
      setShowReviewModal(false);
      setNewReview('');
      Alert.alert('Success', 'Review added successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleBookNow = () => {
    if (!auth.currentUser) {
      Alert.alert('Error', 'Please sign in to book');
      return;
    }
    navigation.navigate('Booking', { hotel });
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={hotel.image} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.name}>{hotel.name}</Text>
        <Text style={styles.location}>{hotel.location}</Text>
        <Text style={styles.rating}>⭐ {hotel.rating}</Text>
        <Text style={styles.price}>${hotel.price}/night</Text>

        {weather && (
          <View style={styles.weatherBox}>
            <Text style={styles.weatherTitle}>Current Weather</Text>
            <Text style={styles.weatherText}>
              {weather.main.temp}°C - {weather.weather[0].description}
            </Text>
          </View>
        )}

        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>

        <View style={styles.reviewsSection}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.reviewsTitle}>Reviews</Text>
            <TouchableOpacity onPress={() => setShowReviewModal(true)}>
              <Text style={styles.addReviewButton}>Add Review</Text>
            </TouchableOpacity>
          </View>

          {reviews.length === 0 ? (
            <Text style={styles.noReviews}>No reviews yet</Text>
          ) : (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewItem}>
                <Text style={styles.reviewUser}>{review.user}</Text>
                <Text style={styles.reviewRating}>⭐ {review.rating}</Text>
                <Text style={styles.reviewText}>{review.text}</Text>
              </View>
            ))
          )}
        </View>
      </View>

      <Modal visible={showReviewModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Your Review</Text>
            <Text style={styles.ratingLabel}>Rating: {newRating}</Text>
            <View style={styles.ratingButtons}>
              {[1, 2, 3, 4, 5].map((num) => (
                <TouchableOpacity
                  key={num}
                  onPress={() => setNewRating(num)}
                  style={[styles.ratingButton, newRating === num && styles.activeRating]}
                >
                  <Text>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.reviewInput}
              placeholder="Write your review..."
              value={newReview}
              onChangeText={setNewReview}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButton} onPress={handleAddReview}>
                <Text style={styles.modalButtonText}>Submit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowReviewModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover'
  },
  content: {
    padding: 20
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10
  },
  location: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5
  },
  rating: {
    fontSize: 18,
    marginBottom: 10
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 20
  },
  weatherBox: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20
  },
  weatherTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5
  },
  weatherText: {
    fontSize: 14
  },
  bookButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 30
  },
  bookButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold'
  },
  reviewsSection: {
    marginTop: 20
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  reviewsTitle: {
    fontSize: 22,
    fontWeight: 'bold'
  },
  addReviewButton: {
    color: '#007AFF',
    fontSize: 16
  },
  noReviews: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic'
  },
  reviewItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  reviewUser: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5
  },
  reviewRating: {
    fontSize: 14,
    marginBottom: 5
  },
  reviewText: {
    fontSize: 14,
    color: '#666'
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 15,
    width: '85%'
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  ratingLabel: {
    fontSize: 16,
    marginBottom: 10
  },
  ratingButtons: {
    flexDirection: 'row',
    marginBottom: 20
  },
  ratingButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginRight: 10
  },
  activeRating: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 10,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 20
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  modalButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5
  },
  cancelButton: {
    backgroundColor: '#999'
  },
  modalButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
