import { db } from "../config/firebase";
import {
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

export const joinTouchSession = async (gameId, userId) => {
  const sessionRef = doc(db, "touch_sessions", gameId);
  await setDoc(sessionRef, {
    [userId]: {
      active: true,
      lastUpdate: serverTimestamp()
    }
  }, { merge: true });
};

export const leaveTouchSession = async (gameId, userId) => {
  const sessionRef = doc(db, "touch_sessions", gameId);
  await setDoc(sessionRef, {
    [userId]: {
      active: false,
      lastUpdate: serverTimestamp()
    }
  }, { merge: true });
};

export const subscribeToTouchSession = (gameId, callback) => {
  const sessionRef = doc(db, "touch_sessions", gameId);
  return onSnapshot(sessionRef, (doc) => {
    if (doc.exists()) {
      callback(doc.data());
    } else {
      callback(null);
    }
  });
};
