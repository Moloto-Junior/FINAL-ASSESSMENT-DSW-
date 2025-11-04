import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAAC34J5vJh3EtyVfLucueHoJw8crm34Js",
  authDomain: "hotelbookings-f7f94.firebaseapp.com",
  projectId: "hotelbookings-f7f94",
  storageBucket: "hotelbookings-f7f94.firebasestorage.app",
  messagingSenderId: "247311960357",
  appId: "1:247311960357:web:7e7570ab28e47216d272cc"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore();
