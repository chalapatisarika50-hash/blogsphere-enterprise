export interface User {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  role: 'admin' | 'user';
  createdAt: string;
  bookmarks?: string[]; // IDs of bookmarked posts
  followers?: string[]; // IDs of users following this user
  following?: string[]; // IDs of followed authors
  reputation?: number; // Gamification points
  isVerified?: boolean; // Verification badge
  badges?: string[]; // Achieved badge titles
  streakDays?: number; // Streak counter
  lastReadAt?: string; // Last read timestamp
  readingHistory?: string[]; // History of post IDs
  twoFactorEnabled?: boolean; // Security 2FA status
}

export type PostStatus = 'draft' | 'published';

export interface PostVersion {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  category: string;
  tags: string[];
  authorId: string;
  authorName?: string; // Hydrated key
  authorImage?: string; // Hydrated key
  authorVerified?: boolean; // Hydrated key
  status: PostStatus;
  views: number;
  likes: string[]; // User IDs who liked this post
  bookmarks?: string[]; // User IDs who bookmarked
  createdAt: string;
  updatedAt: string;
  isScheduled?: boolean;
  publishAt?: string; // ISO date for automatic live publishing
  versions?: PostVersion[]; // Historic version archives
  seoScore?: number; // SEO Checklist optimization rank
}

export interface CommentReaction {
  like: string[]; // User IDs
  love: string[]; // User IDs
  helpful: string[]; // User IDs
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName?: string; // Hydrated from user info
  userImage?: string; // Hydrated from user info
  userVerified?: boolean; // Hydrated key
  content: string;
  parentCommentId: string | null;
  likes: string[]; // Left for compatibility
  reactions?: CommentReaction; // Detailed reactions (Like, Love, Helpful)
  isPinned?: boolean; // Important/pinned by admin/author
  isReported?: boolean; // Flagged contents
  isSpam?: boolean; // Moderated/spam indicator
  createdAt: string;
}

export interface PlatformAnalytics {
  totalPosts: number;
  totalUsers: number;
  totalComments: number;
  totalViews: number;
  viewsByCategory: Record<string, number>;
  popularTags: { tag: string; count: number }[];
  visitorTimeline: { name: string; views: number; unique: number; comments: number }[];
  engagementStats: { name: string; value: number }[];
  authorLeaderboard: { id: string; name: string; score: number; posts: number; verified: boolean }[];
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'achievement' | 'comment' | 'follow' | 'like' | 'moderation' | 'announcement';
  read: boolean;
  createdAt: string;
}
