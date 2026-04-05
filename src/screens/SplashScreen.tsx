import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts';

interface SplashScreenProps {
  navigation: any;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const { checkAuth } = useAuth();

  useEffect(() => {
    const verificarAutenticacao = async () => {
      const isAuthenticated = await checkAuth();

      // Pequeno delay para mostrar a splash
      setTimeout(() => {
        if (isAuthenticated) {
          navigation.replace('Home');
        } else {
          navigation.replace('Login');
        }
      }, 1500);
    };

    verificarAutenticacao();
  }, [checkAuth, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="cash-outline" size={60} color="#1976D2" />
      </View>
      <Text style={styles.title}>App Financeiro</Text>
      <ActivityIndicator size="large" color="#2196F3" style={styles.loading} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 48,
  },
  loading: {
    marginTop: 24,
  },
});

export default SplashScreen;
