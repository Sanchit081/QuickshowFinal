export interface User {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  watchlist: number[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}