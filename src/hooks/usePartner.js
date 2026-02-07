import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export const usePartner = () => {
  const { userProfile } = useAuth();
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile?.partnerId) {
      setLoading(false);
      return;
    }

    const partnerRef = doc(db, 'users', userProfile.partnerId);
    const unsubscribe = onSnapshot(partnerRef, (docSnap) => {
      if (docSnap.exists()) {
        setPartner(docSnap.data());
      } else {
        setPartner(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching partner:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile?.partnerId]);

  return { partner, loading };
};
