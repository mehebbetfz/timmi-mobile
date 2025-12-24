import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Text,
  StatusBar,
} from 'react-native';
import { colors, spacing } from '@core/theme';
import Ionicons from 'react-native-vector-icons/Ionicons';

export const SplashScreen = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background.primary} />
      
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}>
        <View style={styles.iconContainer}>
          <Ionicons name="notifications" size={80} color={colors.primary} />
          <View style={styles.waveEffect} />
        </View>
        
        <Text style={styles.title}>Голосовые</Text>
        <Text style={styles.subtitle}>Напоминания</Text>
        
        <View style={styles.loadingContainer}>
          <View style={styles.loadingDot} />
          <View style={styles.loadingDot} />
          <View style={styles.loadingDot} />
        </View>
      </Animated.View>
      
      <Text style={styles.footerText}>Загрузка приложения...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: spacing.xl,
  },
  waveEffect: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${colors.primary}20`,
    top: -10,
    left: -10,
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: colors.text.primary,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.xxl,
  },
  loadingContainer: {
    flexDirection: 'row',
    marginTop: spacing.xl,
  },
  loadingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
    marginHorizontal: 6,
  },
  footerText: {
    position: 'absolute',
    bottom: spacing.xl,
    color: colors.text.secondary,
    fontSize: 14,
  },
});