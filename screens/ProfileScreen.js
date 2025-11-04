import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { auth, db } from '../firebase.config';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    loadProfile();
    loadBookings();
  }, []);

  const loadProfile = async () => {
    try {
      const doc = await db.collection('users').doc(auth.currentUser.uid).get();
      if (doc.exists) {
        setName(doc.data().name);
        setEmail(doc.data().email);
      }
    } catch (error) {
      console.log('Profile load error:', error);
    }
  };

  const loadBookings = async () => {
    try {
      const snapshot = await db.collection('bookings').where('userId', '==', auth.currentUser.uid).get();
      const fetchedBookings = [];
      snapshot.forEach((doc) => {
        fetchedBookings.push({ id: doc.id, ...doc.data() });
      });
      setBookings(fetchedBookings);
    } catch (error) {
      console.log('Bookings load error:', error);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await db.collection('users').doc(auth.currentUser.uid).update({ name });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userToken');
      await auth.signOut();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      <View style={styles.infoContainer}>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Name"
          />
        ) : (
          <Text style={styles.infoText}>Name: {name}</Text>
        )}
        <Text style={styles.infoText}>Email: {email}</Text>
      </View>

      {isEditing ? (
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.button} onPress={() => setIsEditing(true)}>
          <Text style={styles.buttonText}>Edit Profile</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.bookingsTitle}>My Bookings</Text>
      {bookings.length === 0 ? (
        <Text style={styles.noBookings}>No bookings yet</Text>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.bookingItem}>
              <Text style={styles.bookingHotel}>{item.hotelName}</Text>
              <Text style={styles.bookingDates}>
                {item.checkIn} - {item.checkOut}
              </Text>
              <Text style={styles.bookingTotal}>Total: ${item.total}</Text>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30
  },
  infoContainer: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20
  },
  infoText: {
    fontSize: 16,
    marginBottom: 10
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    fontSize: 16
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold'
  },
  bookingsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 15
  },
  noBookings: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic'
  },
  bookingItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  bookingHotel: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5
  },
  bookingDates: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  bookingTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  logoutButton: {
    backgroundColor: '#ff3b30',
    marginTop: 20
  }
});
