import { db } from "../config/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit
} from "firebase/firestore";

export const getTimelineEvents = async (userId, partnerId) => {
  const events = [];

  // 1. Get Relationship Start (Milestone)
  // Assuming this is stored in user profile, but we can fetch it.
  // Ideally, we'd store milestones in a collection, but let's synthesize it for now.

  // 2. Get Notes/Drawings
  const notesQuery = query(
    collection(db, "users", userId, "notes"),
    orderBy("timestamp", "desc"),
    limit(20)
  );
  const notesSnap = await getDocs(notesQuery);
  notesSnap.forEach(doc => {
    events.push({
      id: doc.id,
      type: 'note',
      ...doc.data(),
      date: doc.data().timestamp?.toDate()
    });
  });

  // 3. Get Daily Answers
  // This is tricky because IDs are date_based.
  // We can query by userId and partnerId if we indexed them, or just fetch recent ones.
  // For MVP, let's skip fetching all answers and focus on photos/notes.

  // 4. Get Photos (from Chats)
  // We need to query chats for messages with type 'image' or 'drawing'
  const chatId = [userId, partnerId].sort().join("_");
  const photosQuery = query(
    collection(db, "chats", chatId, "messages"),
    where("type", "in", ["image", "drawing"]),
    orderBy("createdAt", "desc"),
    limit(20)
  );
  const photosSnap = await getDocs(photosQuery);
  photosSnap.forEach(doc => {
    events.push({
      id: doc.id,
      type: 'photo',
      imageUrl: doc.data().imageUrl,
      senderId: doc.data().senderId,
      date: doc.data().createdAt?.toDate()
    });
  });

  // Sort by date desc
  return events.sort((a, b) => b.date - a.date);
};
