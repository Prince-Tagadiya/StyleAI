import { ClothingItem, UserProfile } from '../types';

// Simple IDB wrapper for storing large images and data locally
const DB_NAME = 'styleai_db';
const DB_VERSION = 1;
const STORES = {
  WARDROBE: 'wardrobe', // For clothing items
  IMAGES: 'images',     // For base64 images (to keep metadata light)
  PROFILES: 'profiles'  // For user profiles
};

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORES.WARDROBE)) db.createObjectStore(STORES.WARDROBE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORES.IMAGES)) db.createObjectStore(STORES.IMAGES);
      if (!db.objectStoreNames.contains(STORES.PROFILES)) db.createObjectStore(STORES.PROFILES);
    };
  });
};

const dbAction = async <T>(storeName: string, mode: IDBTransactionMode, callback: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = callback(store);
    
    transaction.oncomplete = () => resolve((request as IDBRequest<T>)?.result);
    transaction.onerror = () => reject(transaction.error);
  });
};

export const storageService = {
  // Store image in IDB and return a local reference ID
  uploadImage: async (userId: string, base64: string, itemId: string): Promise<string> => {
    await dbAction(STORES.IMAGES, 'readwrite', (store) => store.put(base64, itemId));
    return itemId; // We use the itemId as the reference to retrieve it later
  },

  // Retrieve image content
  getImage: async (imageId: string): Promise<string> => {
    return await dbAction(STORES.IMAGES, 'readonly', (store) => store.get(imageId));
  },

  getItems: async (userId: string): Promise<ClothingItem[]> => {
    const items = await dbAction<ClothingItem[]>(STORES.WARDROBE, 'readonly', (store) => store.getAll());
    
    // Rehydrate images
    const itemsWithImages = await Promise.all(items.map(async (item) => {
        // If imageUrl looks like a URL (http/https), keep it. If it's an ID, fetch from IDB.
        if (item.imageUrl && !item.imageUrl.startsWith('http') && !item.imageUrl.startsWith('data:')) {
            const base64 = await storageService.getImage(item.imageUrl);
            return { ...item, imageUrl: base64 || '' };
        }
        return item;
    }));

    return itemsWithImages.sort((a, b) => b.createdAt - a.createdAt);
  },
  
  saveItem: async (userId: string, item: ClothingItem) => {
    // If imageUrl is a base64 string, separate it? 
    // For now, logic in AddItem calls uploadImage first, which returns an ID.
    // So item.imageUrl should already be the ID coming from AddItem if we update AddItem.
    // However, AddItem currently expects a URL.
    // We already updated AddItem to handle "Cloud URL". 
    // In this local version, 'uploadImage' returns the ID, which is stored as 'imageUrl'.
    // 'getItems' rehydrates it.
    await dbAction(STORES.WARDROBE, 'readwrite', (store) => store.put(item));
  },
  
  toggleFavorite: async (userId: string, itemId: string, currentStatus: boolean) => {
    const item = await dbAction<ClothingItem>(STORES.WARDROBE, 'readonly', (store) => store.get(itemId));
    if (item) {
        item.isFavorite = !currentStatus;
        await dbAction(STORES.WARDROBE, 'readwrite', (store) => store.put(item));
    }
  },
  
  deleteItem: async (userId: string, itemId: string) => {
    await dbAction(STORES.WARDROBE, 'readwrite', (store) => store.delete(itemId));
    // Also delete the image
    await dbAction(STORES.IMAGES, 'readwrite', (store) => store.delete(itemId));
  },

  getProfile: async (userId: string): Promise<UserProfile | null> => {
    return await dbAction(STORES.PROFILES, 'readonly', (store) => store.get(userId));
  },

  saveProfile: async (userId: string, profile: UserProfile) => {
    await dbAction(STORES.PROFILES, 'readwrite', (store) => store.put(profile, userId));
  }
};
