import React, { useEffect } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const Heart = ({ delay, startX, size, duration }) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    translateY.value = withDelay(delay, withRepeat(withTiming(-height, { duration: duration, easing: Easing.linear }), -1));
    opacity.value = withDelay(delay, withRepeat(withSequence(
      withTiming(0.8, { duration: 500 }),
      withTiming(0.8, { duration: duration - 1000 }),
      withTiming(0, { duration: 500 })
    ), -1));
    scale.value = withDelay(delay, withRepeat(withSequence(
      withTiming(1.2, { duration: duration / 2 }),
      withTiming(0.8, { duration: duration / 2 })
    ), -1));
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { scale: scale.value }
      ],
      opacity: opacity.value,
      left: startX,
    };
  });

  return (
    <Animated.View style={[styles.heart, animatedStyle]}>
      <Ionicons name="heart" size={size} color="rgba(255, 182, 193, 0.6)" />
    </Animated.View>
  );
};

export const FloatingHearts = () => {
  const hearts = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    delay: Math.random() * 5000,
    startX: Math.random() * (width - 40),
    size: 20 + Math.random() * 30, // Random size between 20 and 50
    duration: 4000 + Math.random() * 3000 // Random duration
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      {hearts.map(heart => (
        <Heart
          key={heart.id}
          delay={heart.delay}
          startX={heart.startX}
          size={heart.size}
          duration={heart.duration}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1, // Behind everything
    overflow: 'hidden',
  },
  heart: {
    position: 'absolute',
    bottom: -50,
  },
});
