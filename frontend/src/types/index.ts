export interface UserDocument {
  uid: string;
  email: string | null;
  displayName: string | null;
  createdAt: any; // Firestore Timestamp
}

export interface SpotlightItem {
  id?: string;
  imageUrl: string;
  username: string;
  layoutId: string;
  createdAt: any; // Firestore Timestamp
  likes: number;
}

export interface SessionRecord {
  id?: string;
  userId: string;
  layoutId: string;
  createdAt: any; // Firestore Timestamp
}

export type PhotoLayout = {
  id: string;
  name: string;
  poses: number;
  previewUrl: string;
  aspectRatio: number; // e.g., 2/3 for photo strips
  templateImage?: string; // overlay frame
  tag?: string;
  size?: string;
  columns?: number;
};


