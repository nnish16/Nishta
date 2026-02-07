import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { getTimelineEvents } from '../../src/services/timeline';
import { IconSymbol } from '@/components/ui/icon-symbol';
import Svg, { Path } from 'react-native-svg';

export default function TimelineScreen() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, []);

  const loadTimeline = async () => {
    if (!userProfile?.partnerId) return;
    try {
      const data = await getTimelineEvents(user.uid, userProfile.partnerId);
      setEvents(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderEvent = ({ item }) => {
    const isMe = item.senderId === user.uid;
    const dateStr = item.date ? item.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';

    return (
      <View style={styles.eventContainer}>
        <View style={styles.timelineLine} />
        <View style={styles.dateBubble}>
          <Text style={styles.dateText}>{dateStr}</Text>
        </View>

        <View style={styles.card}>
          {item.type === 'photo' && (
            <View>
              <Image source={{ uri: item.imageUrl }} style={styles.photo} />
              <View style={styles.captionContainer}>
                <Text style={styles.captionText}>{isMe ? "You sent a photo" : "Partner sent a photo"}</Text>
              </View>
            </View>
          )}

          {item.type === 'note' && (
            <View style={styles.noteContainer}>
              <Text style={styles.noteTitle}>{isMe ? "You sent a note" : "Partner sent a note"}</Text>
              <View style={styles.miniCanvas}>
                 <Svg height="100" width="200" viewBox="0 0 300 300">
                    {item.paths?.map((d, index) => (
                      <Path
                        key={index}
                        d={d}
                        stroke="#FF1493"
                        strokeWidth={5}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                 </Svg>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF69B4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color="#FF69B4" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Our Memories</Text>
        <View style={{ width: 28 }} />
      </View>

      <FlatList
        data={events}
        renderItem={renderEvent}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No memories yet. Start creating them! 📸</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5',
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF1493',
  },
  listContent: {
    padding: 20,
  },
  eventContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  timelineLine: {
    position: 'absolute',
    left: 24,
    top: 0,
    bottom: -30,
    width: 2,
    backgroundColor: '#FFB6C1',
    zIndex: -1,
  },
  dateBubble: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF69B4',
    marginRight: 15,
    zIndex: 1,
  },
  dateText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF1493',
    textAlign: 'center',
  },
  card: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    transform: [{ rotate: '-1deg' }], // Polaroid tilt effect
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: '#EEE',
  },
  captionContainer: {
    marginTop: 10,
  },
  captionText: {
    fontFamily: 'SpaceMono', // Fallback
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  noteContainer: {
    alignItems: 'center',
  },
  noteTitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  miniCanvas: {
    height: 100,
    width: '100%',
    backgroundColor: '#FFF0F5',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
  },
});
