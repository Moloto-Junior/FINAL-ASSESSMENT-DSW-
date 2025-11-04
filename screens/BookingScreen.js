import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { auth, db } from '../firebase.config';

export default function BookingScreen({ route, navigation }) {
  const { hotel } = route.params;
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [rooms, setRooms] = useState(1);

  const calculateTotal = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days * hotel.price * rooms;
  };

  const handleConfirmBooking = async () => {
    if (!checkIn || !checkOut) {
      Alert.alert('Error', 'Please select check-in and check-out dates');
      return;
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
      Alert.alert('Error', 'Check-out date must be after check-in date');
      return;
    }

    try {
      await db.collection('bookings').add({
        userId: auth.currentUser.uid,
        hotelId: hotel.id,
        hotelName: hotel.name,
        checkIn,
        checkOut,
        rooms,
        total: calculateTotal(),
        createdAt: new Date().toISOString()
      });
      Alert.alert('Success', `Booking confirmed! Total: $${calculateTotal()}`, [
        { text: 'OK', onPress: () => navigation.navigate('MainTabs') }
      ]);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Book {hotel.name}</Text>
      
      <Text style={styles.label}>Check in Date</Text>
      <Calendar
        onDayPress={(day) => setCheckIn(day.dateString)}
        markedDates={{
          [checkIn]: { selected: true, selectedColor: '#007AFF' }
        }}
        minDate={new Date().toISOString().split('T')[0]}
      />

      <Text style={styles.label}>Check-out Date</Text>
      <Calendar
        onDayPress={(day) => setCheckOut(day.dateString)}
        markedDates={{
          [checkOut]: { selected: true, selectedColor: '#007AFF' }
        }}
        minDate={checkIn || new Date().toISOString().split('T')[0]}
      />

      <View style={styles.roomsContainer}>
        <Text style={styles.label}>Number of Rooms</Text>
        <View style={styles.roomsButtons}>
          <TouchableOpacity
            style={styles.roomButton}
            onPress={() => setRooms(Math.max(1, rooms - 1))}
          >
            <Text style={styles.roomButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.roomsCount}>{rooms}</Text>
          <TouchableOpacity
            style={styles.roomButton}
            onPress={() => setRooms(rooms + 1)}
          >
            <Text style={styles.roomButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Booking Summary</Text>
        <Text style={styles.summaryText}>Hotel: {hotel.name}</Text>
        <Text style={styles.summaryText}>Checkin: {checkIn || 'Not selected'}</Text>
        <Text style={styles.summaryText}>Checkout: {checkOut || 'Not selected'}</Text>
        <Text style={styles.summaryText}>Rooms: {rooms}</Text>
        <Text style={styles.total}>Total: ${calculateTotal()}</Text>
      </View>

      <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBooking}>
        <Text style={styles.confirmButtonText}>Confirm Booking</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 40
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10
  },
  roomsContainer: {
    marginTop: 20
  },
  roomsButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10
  },
  roomButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  roomButtonText: {
    color: '#fff',
    fontSize: 24
  },
  roomsCount: {
    fontSize: 24,
    marginHorizontal: 20
  },
  summary: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 10,
    marginTop: 30
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  summaryText: {
    fontSize: 16,
    marginBottom: 8
  },
  total: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 10
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 40
  },
  confirmButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold'
  }
});
