import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { auth } from './firebase.config';
import AppNavigator from './navigation/AppNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);

  useEffect(() => {
    checkFirstLaunch();
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const checkFirstLaunch = async () => {
    const value = await AsyncStorage.getItem('alreadyLaunched');
    if (value === null) {
      setIsFirstLaunch(true);
    } else {
      setIsFirstLaunch(false);
    }
  };

  if (loading || isFirstLaunch === null) {
    return null;
  }

  return (
    <NavigationContainer>
      <AppNavigator user={user} isFirstLaunch={isFirstLaunch} />
    </NavigationContainer>
  );
}
