
import { ClothingItem, UserProfile, StyleGender } from '../types';
import { db, collection, addDoc, getDocs, doc, setDoc, getDoc, updateDoc, deleteDoc, query, where, orderBy, storage, ref, uploadString, getDownloadURL } from './firebase';

export const storageService = {
  // Now uploads to Firebase Storage
  uploadImage: async (userId: string, base64: string, itemId: string): Promise<string> => {
    try {
      const storageRef = ref(storage, `users/${userId}/${itemId}.jpg`);
      await uploadString(storageRef, base64, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (e) {
      console.error("Firebase Storage Upload Failed", e);
      throw e;
    }
  },

  getItems: async (userId: string): Promise<ClothingItem[]> => {
    const q = query(
      collection(db, `users/${userId}/wardrobe`),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ClothingItem));
  },
  
  saveItem: async (userId: string, item: ClothingItem) => {
    const { id, ...data } = item;
    await addDoc(collection(db, `users/${userId}/wardrobe`), data);
  },
  
  toggleFavorite: async (userId: string, itemId: string, currentStatus: boolean) => {
    const itemRef = doc(db, `users/${userId}/wardrobe`, itemId);
    await updateDoc(itemRef, { isFavorite: !currentStatus });
  },
  
  deleteItem: async (userId: string, itemId: string) => {
    await deleteDoc(doc(db, `users/${userId}/wardrobe`, itemId));
  },

  getProfile: async (userId: string): Promise<UserProfile | null> => {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  },

  saveProfile: async (userId: string, profile: UserProfile) => {
    await setDoc(doc(db, "users", userId), profile, { merge: true });
  }
};
