import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../src/context/AuthContext';
import { usePartner } from '../../src/hooks/usePartner';
import { differenceInDays } from 'date-fns';
import { updateUserStatus, sendNudge, uploadImage, updateUserProfilePhoto } from '../../src/services/database';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { FloatingHearts } from '@/components/FloatingHearts';

export default function HomeScreen() {
  const router = useRouter();
  const { userProfile, user } = useAuth();
  const { partner, loading: partnerLoading } = usePartner();
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Calculate days together (fallback to createdAt or today)
  const startDate = userProfile?.relationshipStartDate?.toDate() || userProfile?.createdAt?.toDate() || new Date();
  const daysTogether = differenceInDays(new Date(), startDate) + 1;

  const handleStatusUpdate = async (status, mood) => {
    setUpdatingStatus(true);
    try {
      await updateUserStatus(user.uid, status, mood);
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleNudge = async () => {
    if (!partner) return;
    try {
      await sendNudge(user.uid, partner.uid);
      Alert.alert("Sent!", "You sent a nudge to your partner 💖");
    } catch (error) {
      Alert.alert("Error", "Could not send nudge");
    }
  };

  const handleUpdatePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.5,
        aspect: [1, 1],
      });

      if (!result.canceled) {
        setUploadingPhoto(true);
        const uploadUrl = await uploadImage(result.assets[0].uri, `profiles/${user.uid}_${Date.now()}.jpg`);
        await updateUserProfilePhoto(user.uid, uploadUrl);
        Alert.alert("Updated!", "Your photo has been updated on your partner's screen 📸");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to update photo");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const StatusButton = ({ emoji, label, statusText }) => (
    <TouchableOpacity
      style={styles.statusButton}
      onPress={() => handleStatusUpdate(statusText, emoji)}
    >
      <Text style={styles.statusEmoji}>{emoji}</Text>
      <Text style={styles.statusLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FloatingHearts />
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.daysContainer}>
          <IconSymbol name="house.fill" size={30} color="#FF69B4" />
          <Text style={styles.daysCount}>{daysTogether}</Text>
          <Text style={styles.daysLabel}>Days Together</Text>
        </View>
      </View>

      {/* Partner Status Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Partner</Text>
        {partnerLoading ? (
          <ActivityIndicator color="#FF69B4" />
        ) : partner ? (
          <View style={styles.partnerInfo}>
            <View style={styles.avatarContainer}>
              {partner.photoUrl ? (
                <Image source={{ uri: partner.photoUrl }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{partner.displayName?.[0]?.toUpperCase()}</Text>
                </View>
              )}
            </View>
            <View style={styles.partnerStatus}>
              <Text style={styles.partnerName}>{partner.displayName}</Text>
              <Text style={styles.statusText}>
                {partner.mood} {partner.status}
              </Text>
              <Text style={styles.lastActive}>
                {partner.lastActive ? "Active recently" : "Offline"}
              </Text>
            </View>
            <View style={styles.partnerActions}>
              <TouchableOpacity style={styles.nudgeButton} onPress={handleNudge}>
                <Text style={styles.nudgeText}>👋 Nudge</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.scribbleButton} onPress={() => router.push('/scribble')}>
                <Text style={styles.scribbleText}>✍️ Note</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => router.push('/timeline')}>
               <Text style={styles.timelineLink}>View Our Memory Lane 📅</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.waitingText}>Waiting for partner to connect...</Text>
        )}
      </View>

      {/* My Photo Update */}
       <TouchableOpacity style={styles.photoButton} onPress={handleUpdatePhoto} disabled={uploadingPhoto}>
          {uploadingPhoto ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.photoButtonText}>📸 Update My Photo (Photo Drop)</Text>
          )}
        </TouchableOpacity>

      {/* My Status Update */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>How are you feeling?</Text>
        <View style={styles.statusGrid}>
          <StatusButton emoji="🥰" label="Love" statusText="Feeling loved" />
          <StatusButton emoji="😴" label="Sleepy" statusText="Going to sleep" />
          <StatusButton emoji="🥺" label="Miss You" statusText="Missing you" />
          <StatusButton emoji="😤" label="Busy" statusText="Working hard" />
        </View>
      </View>

    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5', // Lavender Blush
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  daysContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 100, // Circle or pill
    width: 200,
    height: 200,
    justifyContent: 'center',
    shadowColor: '#FF69B4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 5,
    borderColor: '#FFB6C1',
  },
  daysCount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF1493',
  },
  daysLabel: {
    fontSize: 16,
    color: '#DB7093',
    fontWeight: '600',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  partnerInfo: {
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#FF69B4',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FF69B4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFB6C1',
  },
  avatarText: {
    color: 'white',
    fontSize: 48,
    fontWeight: 'bold',
  },
  partnerStatus: {
    alignItems: 'center',
    marginBottom: 20,
  },
  partnerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statusText: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  lastActive: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  partnerActions: {
    flexDirection: 'row',
    gap: 15,
  },
  nudgeButton: {
    backgroundColor: '#FFE4E1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  nudgeText: {
    color: '#FF69B4',
    fontWeight: 'bold',
    fontSize: 16,
  },
  scribbleButton: {
    backgroundColor: '#E0FFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  scribbleText: {
    color: '#00CED1',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timelineLink: {
    marginTop: 15,
    color: '#FF1493',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  waitingText: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 10,
  },
  photoButton: {
    backgroundColor: '#FF1493',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  photoButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statusButton: {
    width: '48%', // 2 columns
    backgroundColor: '#F8F8F8',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  statusEmoji: {
    fontSize: 32,
    marginBottom: 5,
  },
  statusLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
});
