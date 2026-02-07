import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert, ActivityIndicator, PanResponder } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '../src/context/AuthContext';
import { sendNote } from '../src/services/database';

export default function ScribbleScreen() {
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const currentPathRef = useRef(''); // Ref to track current path for release handler
  const [sending, setSending] = useState(false);
  const { user, userProfile } = useAuth();
  const router = useRouter();

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const newPath = `M${locationX},${locationY}`;
        currentPathRef.current = newPath;
        setCurrentPath(newPath);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const newPoint = ` L${locationX},${locationY}`;
        currentPathRef.current += newPoint;
        setCurrentPath(currentPathRef.current);
      },
      onPanResponderRelease: () => {
        if (currentPathRef.current) {
          setPaths((prev) => [...prev, currentPathRef.current]);
          currentPathRef.current = '';
          setCurrentPath('');
        }
      },
    })
  ).current;

  const handleSend = async () => {
    if (paths.length === 0) return;
    if (!userProfile?.partnerId) {
      Alert.alert('Error', 'No partner linked!');
      return;
    }

    setSending(true);
    try {
      await sendNote(user.uid, userProfile.partnerId, paths);
      Alert.alert('Sent!', 'Your love note has been sent 💌');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to send note');
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const handleClear = () => {
    setPaths([]);
    setCurrentPath('');
    currentPathRef.current = '';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Send a Love Note</Text>
        <TouchableOpacity onPress={handleSend} disabled={sending || paths.length === 0}>
          {sending ? (
            <ActivityIndicator color="#FF1493" />
          ) : (
            <Text style={[styles.sendText, paths.length === 0 && styles.disabledText]}>Send</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.canvasWrapper} {...panResponder.panHandlers}>
        <View style={styles.canvasContainer}>
          <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
            {paths.map((d, index) => (
              <Path
                key={index}
                d={d}
                stroke="#FF1493"
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {currentPath ? (
              <Path
                d={currentPath}
                stroke="#FF1493"
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>
          {paths.length === 0 && !currentPath && (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholderText}>Draw something sweet...</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5', // Lavender Blush
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelText: {
    color: '#666',
    fontSize: 16,
  },
  sendText: {
    color: '#FF1493',
    fontWeight: 'bold',
    fontSize: 16,
  },
  disabledText: {
    color: '#FFB6C1',
  },
  canvasWrapper: {
    flex: 1,
    margin: 20,
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFB6C1',
  },
  placeholderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  placeholderText: {
    color: '#DDD',
    fontSize: 24,
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  clearButton: {
    padding: 10,
  },
  clearText: {
    color: '#666',
  },
});
