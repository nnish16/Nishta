import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence, Easing } from 'react-native-reanimated';
import { useAuth } from '../../src/context/AuthContext';
import { joinTouchSession, leaveTouchSession, subscribeToTouchSession } from '../../src/services/touch';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TouchScreen() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [partnerTouching, setPartnerTouching] = useState(false);
  const [iAmTouching, setIAmTouching] = useState(false);

  const gameId = [user.uid, userProfile.partnerId].sort().join('_');

  // Animation values
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    const unsubscribe = subscribeToTouchSession(gameId, (data) => {
      if (data && userProfile?.partnerId) {
        const partnerData = data[userProfile.partnerId];
        const isPartnerActive = partnerData?.active;
        setPartnerTouching(isPartnerActive);
      }
    });

    return () => {
      unsubscribe();
      leaveTouchSession(gameId, user.uid);
    };
  }, []);

  useEffect(() => {
    if (iAmTouching && partnerTouching) {
      // Both touching! Trigger effects
      Vibration.vibrate([0, 500, 200, 500], true); // Heartbeat pattern
      startHeartbeatAnimation();
    } else {
      Vibration.cancel();
      stopHeartbeatAnimation();
    }
  }, [iAmTouching, partnerTouching]);

  const startHeartbeatAnimation = () => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 100 }),
        withTiming(1, { duration: 100 }),
        withTiming(1.2, { duration: 100 }),
        withTiming(1, { duration: 500 })
      ),
      -1,
      true
    );
    glowOpacity.value = withRepeat(withTiming(0.8, { duration: 1000 }), -1, true);
  };

  const stopHeartbeatAnimation = () => {
    scale.value = withTiming(1);
    glowOpacity.value = withTiming(0);
  };

  const handlePressIn = async () => {
    setIAmTouching(true);
    await joinTouchSession(gameId, user.uid);
  };

  const handlePressOut = async () => {
    setIAmTouching(false);
    await leaveTouchSession(gameId, user.uid);
  };

  const animatedHeartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color="#FF69B4" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Touch Connection</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.instructions}>
          {partnerTouching
            ? "Partner is here! Touch the heart to connect."
            : "Touch and hold the heart. Wait for your partner..."}
        </Text>

        <View style={styles.heartContainer}>
          <Animated.View style={[styles.glowRing, animatedGlowStyle]} />
          <TouchableOpacity
            activeOpacity={1}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <Animated.View style={[styles.heartButton, animatedHeartStyle]}>
              <IconSymbol name="heart.fill" size={100} color={iAmTouching && partnerTouching ? "#FF1493" : "#FF69B4"} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        {iAmTouching && partnerTouching && (
          <Text style={styles.connectedText}>CONNECTED ❤️</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 50,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF1493',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  instructions: {
    fontSize: 18,
    color: '#666',
    marginBottom: 50,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  heartContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartButton: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  glowRing: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(255, 20, 147, 0.3)',
    zIndex: 1,
  },
  connectedText: {
    marginTop: 50,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF1493',
    letterSpacing: 2,
  },
});
