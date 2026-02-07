import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../../src/context/AuthContext';
import { logout } from '../../src/services/auth';
import { linkPartner as linkPartnerDb } from '../../src/services/database';

export default function PairingScreen() {
  const { userProfile } = useAuth();
  const [partnerCode, setPartnerCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(userProfile?.pairingCode);
    Alert.alert('Copied!', 'Code copied to clipboard');
  };

  const handleLinkPartner = async () => {
    if (!partnerCode) {
      Alert.alert('Error', 'Please enter a partner code');
      return;
    }

    setLoading(true);
    try {
      await linkPartnerDb(userProfile.uid, partnerCode.toUpperCase());
      Alert.alert('Success!', 'You are now linked with your partner ❤️');
      // Navigation handled by AuthContext updates in RootLayout
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(error);
    }
  };

  if (!userProfile) return null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Pair with Partner</Text>
        <Text style={styles.description}>
          Share this code with your partner or enter their code below to connect.
        </Text>

        <View style={styles.codeContainer}>
          <Text style={styles.codeLabel}>Your Code:</Text>
          <TouchableOpacity onPress={handleCopyCode} style={styles.codeBox}>
            <Text style={styles.codeText}>{userProfile.pairingCode}</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>Tap to copy</Text>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Enter Partner's Code:</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. AB12CD"
            value={partnerCode}
            onChangeText={setPartnerCode}
            autoCapitalize="characters"
            maxLength={6}
          />
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLinkPartner}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Linking...' : 'Link Partner'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF0F5',
    padding: 20,
    justifyContent: 'center',
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF1493',
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 30,
  },
  codeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  codeLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  codeBox: {
    backgroundColor: '#FFE4E1',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFB6C1',
    marginBottom: 5,
  },
  codeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF1493',
    letterSpacing: 5,
  },
  hint: {
    fontSize: 12,
    color: '#999',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#EEE',
  },
  orText: {
    marginHorizontal: 10,
    color: '#999',
    fontWeight: 'bold',
  },
  inputContainer: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
    marginLeft: 5,
  },
  input: {
    backgroundColor: '#F8F8F8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 18,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  button: {
    backgroundColor: '#FF69B4',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#FFB6C1',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  logoutText: {
    color: '#999',
    fontSize: 14,
  }
});
