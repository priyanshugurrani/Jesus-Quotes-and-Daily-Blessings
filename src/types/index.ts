import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  isSubscribed?: boolean;
}

export interface Post {
  id: string;
  imageUrl: string;
  caption: string;
  timestamp: Timestamp;
  authorId: string;
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  timestamp: Timestamp;
  parentId?: string;
  isSubscribed?: boolean;
  likesCount?: number;
  repliesCount?: number;
}

export interface CommentLike {
  id: string;
  commentId: string;
  userId: string;
  timestamp: Timestamp;
}

export interface Like {
  id: string;
  postId: string;
  userId: string;
  timestamp: Timestamp;
}

export interface Status {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  imageUrl?: string;
  text?: string;
  type: 'image' | 'text';
  createdAt: Timestamp;
  expiresAt: Timestamp;
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
}

export interface StatusComment {
  id: string;
  statusId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  timestamp: Timestamp;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  text: string;
  mood: Mood;
  moodMessage: string;
  timestamp: Timestamp;
}

export type Mood = 'Happy' | 'Sad' | 'Stressed' | 'Thankful' | 'Confused';

export interface MoodConfig {
  mood: Mood;
  icon: string;
  color: string;
  messages: string[];
}
