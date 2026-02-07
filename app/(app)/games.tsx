import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function GamesScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.headerTitle}>Fun & Games</Text>

      <TouchableOpacity
        style={styles.gameCard}
        onPress={() => router.push('/games/tictactoe')}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>⭕️❌</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.gameTitle}>Tic-Tac-Toe</Text>
          <Text style={styles.gameDescription}>Classic game to decide who does the dishes!</Text>
        </View>
        <IconSymbol name="chevron.right" size={24} color="#FF69B4" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.gameCard}
        onPress={() => router.push('/games/daily_question')}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>❓</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.gameTitle}>Daily Question</Text>
          <Text style={styles.gameDescription}>Answer deeply to unlock partner's response.</Text>
        </View>
        <IconSymbol name="chevron.right" size={24} color="#FF69B4" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.gameCard}
        onPress={() => router.push('/games/touch')}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>💓</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.gameTitle}>Heartbeat</Text>
          <Text style={styles.gameDescription}>Hold the heart together to feel the connection.</Text>
        </View>
        <IconSymbol name="chevron.right" size={24} color="#FF69B4" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 30,
    textAlign: 'center',
  },
  gameCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  disabledCard: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFE4E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  emoji: {
    fontSize: 30,
  },
  textContainer: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  gameDescription: {
    fontSize: 14,
    color: '#666',
  },
});
