import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { getDailyQuestion, getDailyAnswers, submitDailyAnswer } from '../../src/services/questions';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function DailyQuestionScreen() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState({ myAnswer: null, partnerAnswer: null });
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const q = await getDailyQuestion();
      setQuestion(q);

      if (userProfile?.partnerId) {
        const a = await getDailyAnswers(user.uid, userProfile.partnerId);
        setAnswers(a);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to load daily question");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!inputText.trim()) return;
    setSubmitting(true);
    try {
      await submitDailyAnswer(user.uid, userProfile.partnerId, question.id, inputText);
      setInputText('');
      await loadData(); // Reload to show answer
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF69B4" />
      </View>
    );
  }

  const bothAnswered = answers.myAnswer && answers.partnerAnswer;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color="#FF69B4" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Question</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.questionCard}>
          <Text style={styles.questionLabel}>TODAY'S QUESTION</Text>
          <Text style={styles.questionText}>{question?.text}</Text>
        </View>

        {/* My Answer Section */}
        {answers.myAnswer ? (
          <View style={[styles.answerCard, styles.myAnswerCard]}>
             <Text style={styles.answerLabel}>Your Answer</Text>
             <Text style={styles.answerText}>{answers.myAnswer.text}</Text>
          </View>
        ) : (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Answer to unlock partner's response!</Text>
            <TextInput
              style={styles.input}
              placeholder="Type your answer here..."
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity
              style={[styles.submitButton, !inputText.trim() && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={submitting || !inputText.trim()}
            >
              <Text style={styles.submitButtonText}>{submitting ? 'Posting...' : 'Post Answer'}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Partner Answer Section */}
        <View style={[styles.answerCard, styles.partnerAnswerCard]}>
          <Text style={styles.answerLabel}>Partner's Answer</Text>
          {bothAnswered ? (
            <Text style={styles.answerText}>{answers.partnerAnswer.text}</Text>
          ) : (
            <View style={styles.lockedContainer}>
              <Text style={styles.lockedEmoji}>🔒</Text>
              <Text style={styles.lockedText}>
                {answers.partnerAnswer
                  ? "Partner has answered! Post yours to see it."
                  : "Waiting for partner to answer..."}
              </Text>
            </View>
          )}
        </View>

      </ScrollView>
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
    backgroundColor: '#FFF0F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF1493',
  },
  content: {
    padding: 20,
  },
  questionCard: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#FF69B4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  questionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF69B4',
    marginBottom: 10,
    letterSpacing: 1,
  },
  questionText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    lineHeight: 30,
  },
  answerCard: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
  },
  myAnswerCard: {
    backgroundColor: '#FFE4E1',
  },
  partnerAnswerCard: {
    backgroundColor: '#E0FFFF',
  },
  answerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
  },
  answerText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  inputContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: 15,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 16,
    marginBottom: 15,
  },
  submitButton: {
    backgroundColor: '#FF69B4',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#FFB6C1',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  lockedContainer: {
    alignItems: 'center',
    padding: 20,
  },
  lockedEmoji: {
    fontSize: 32,
    marginBottom: 10,
  },
  lockedText: {
    color: '#888',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
