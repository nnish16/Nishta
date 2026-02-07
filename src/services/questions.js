import { db } from "../config/firebase";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
  addDoc,
  orderBy,
  limit
} from "firebase/firestore";

// Daily Questions Logic

export const getDailyQuestion = async () => {
  // In a real app, this might come from a curated list in DB or hardcoded list based on day of year
  const questions = [
    "What is your favorite memory of us?",
    "What is one thing you love about me?",
    "Where do you see us in 5 years?",
    "What is your ideal date night?",
    "What song reminds you of me?",
    "If we could travel anywhere right now, where would we go?",
    "What is the funniest thing we've done together?",
    "What is your love language?",
    "What is a small thing I do that makes you smile?",
    "What was your first impression of me?"
  ];

  // Use day of year to pick a question index
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  const questionText = questions[dayOfYear % questions.length];
  const questionId = `q_${dayOfYear % questions.length}`; // Simple ID strategy

  return { id: questionId, text: questionText };
};

export const submitDailyAnswer = async (userId, partnerId, questionId, text) => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const answerId = `${today}_${userId}`;

  const answerRef = doc(db, "daily_answers", answerId);
  await setDoc(answerRef, {
    userId,
    partnerId,
    questionId,
    text,
    date: today,
    createdAt: serverTimestamp()
  });
};

export const getDailyAnswers = async (userId, partnerId) => {
  const today = new Date().toISOString().split('T')[0];

  // Get my answer
  const myAnswerRef = doc(db, "daily_answers", `${today}_${userId}`);
  const myAnswerSnap = await getDoc(myAnswerRef);

  // Get partner's answer
  const partnerAnswerRef = doc(db, "daily_answers", `${today}_${partnerId}`);
  const partnerAnswerSnap = await getDoc(partnerAnswerRef);

  return {
    myAnswer: myAnswerSnap.exists() ? myAnswerSnap.data() : null,
    partnerAnswer: partnerAnswerSnap.exists() ? partnerAnswerSnap.data() : null
  };
};
