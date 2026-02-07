import { db, storage } from "../config/firebase";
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
  addDoc
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// User Operations

export const createUserProfile = async (userId, email, name) => {
  const pairingCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const userRef = doc(db, "users", userId);

  await setDoc(userRef, {
    uid: userId,
    email,
    displayName: name,
    pairingCode,
    partnerId: null,
    status: "Love is in the air",
    mood: "happy",
    createdAt: serverTimestamp(),
  });

  return { pairingCode };
};

export const getUserProfile = async (userId) => {
  const userRef = doc(db, "users", userId);
  const docSnap = await getDoc(userRef);

  if (docSnap.exists()) {
    return docSnap.data();
  } else {
    throw new Error("User profile not found");
  }
};

export const updateUserStatus = async (userId, status, mood) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    status,
    mood,
    lastActive: serverTimestamp()
  });
};

export const updateUserProfilePhoto = async (userId, photoUrl) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    photoUrl,
    lastPhotoUpdate: serverTimestamp()
  });
};

// Pairing Operations

export const linkPartner = async (userId, partnerCode) => {
  // Find partner by code
  const q = query(collection(db, "users"), where("pairingCode", "==", partnerCode));
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    throw new Error("Invalid pairing code");
  }

  const partnerDoc = querySnapshot.docs[0];
  const partnerData = partnerDoc.data();

  if (partnerData.uid === userId) {
    throw new Error("You cannot pair with yourself!");
  }

  // Update current user
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    partnerId: partnerData.uid
  });

  // Update partner
  const partnerRef = doc(db, "users", partnerData.uid);
  await updateDoc(partnerRef, {
    partnerId: userId
  });

  return partnerData;
};

// Feature Operations (Generic)

export const sendMessage = async (senderId, receiverId, text) => {
  const chatId = [senderId, receiverId].sort().join("_");
  const messagesRef = collection(db, "chats", chatId, "messages");

  await addDoc(messagesRef, {
    text,
    senderId,
    createdAt: serverTimestamp(),
    type: "text"
  });
};

export const sendDrawing = async (senderId, receiverId, drawingUrl) => {
  const chatId = [senderId, receiverId].sort().join("_");
  const messagesRef = collection(db, "chats", chatId, "messages");

  await addDoc(messagesRef, {
    imageUrl: drawingUrl,
    senderId,
    createdAt: serverTimestamp(),
    type: "drawing"
  });
};

export const updateGameState = async (gameId, gameState) => {
  const gameRef = doc(db, "games", gameId);
  await setDoc(gameRef, {
    ...gameState,
    updatedAt: serverTimestamp()
  }, { merge: true });
};

export const getGameRef = (gameId) => doc(db, "games", gameId);

export const uploadImage = async (uri, path) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, blob);
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    console.error("Error uploading image: ", error);
    throw error;
  }
};

export const sendNudge = async (senderId, receiverId) => {
  const receiverRef = doc(db, "users", receiverId);
  await updateDoc(receiverRef, {
    lastNudge: {
      timestamp: serverTimestamp(),
      senderId
    }
  });
};

export const sendNote = async (senderId, receiverId, paths) => {
  const notesRef = collection(db, "users", receiverId, "notes");
  await addDoc(notesRef, {
    paths,
    senderId,
    timestamp: serverTimestamp(),
    type: "drawing"
  });
};
