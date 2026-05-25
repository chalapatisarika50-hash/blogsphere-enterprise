import { User, Post, Comment, PlatformAnalytics, CommentReaction, AppNotification, PostVersion } from '../types';

let jwtToken = localStorage.getItem('blogsphere_token') || '';
let currentUser: User | null = null;

try {
  const savedUser = localStorage.getItem('blogsphere_user');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }
} catch (e) {
  console.error("Failed to parse saved user in local storage", e);
}

export function setAuth(token: string, user: User) {
  jwtToken = token;
  currentUser = user;
  localStorage.setItem('blogsphere_token', token);
  localStorage.setItem('blogsphere_user', JSON.stringify(user));
}

export function clearAuth() {
  jwtToken = '';
  currentUser = null;
  localStorage.removeItem('blogsphere_token');
  localStorage.removeItem('blogsphere_user');
}

export function getToken() {
  return jwtToken;
}

export function getCurrentUser() {
  return currentUser;
}

export function isAuthenticated() {
  return !!jwtToken;
}

const API_BASE = '/api';

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  
  if (jwtToken) {
    headers.set('Authorization', `Bearer ${jwtToken}`);
  }
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: any = {};
  try {
    if (text) data = JSON.parse(text);
  } catch (e) {
    data = { error: text };
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

// REST Client definitions
export const api = {
  // Auth
  register: (payload: any) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload: any) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  
  // Profile
  updateProfile: (payload: any) => request('/users/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  getBookmarks: () => request<Post[]>('/users/bookmarks'),
  toggleBookmark: (postId: string) => request(`/posts/${postId}/bookmark`, { method: 'POST' }),

  // Posts
  getPosts: (filters: { search?: string; category?: string; tag?: string; status?: string; authorId?: string; sortBy?: string } = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.set(key, val);
    });
    const query = params.toString() ? `?${params.toString()}` : '';
    return request<Post[]>(`/posts${query}`);
  },
  getPost: (id: string) => request<Post>(`/posts/${id}`),
  createPost: (postData: Partial<Post>) => request<Post>('/posts', { method: 'POST', body: JSON.stringify(postData) }),
  updatePost: (id: string, postData: Partial<Post>) => request<Post>(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(postData) }),
  deletePost: (id: string) => request(`/posts/${id}`, { method: 'DELETE' }),
  toggleLikePost: (id: string) => request<{ liked: boolean; likesCount: number; likes: string[] }>(`/posts/${id}/like`, { method: 'POST' }),

  // Comments
  getComments: (postId: string) => request<Comment[]>(`/posts/${postId}/comments`),
  addComment: (postId: string, payload: { content: string; parentCommentId: string | null }) => 
    request<Comment>(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(payload) }),
  updateComment: (commentId: string, content: string) => 
    request<Comment>(`/comments/${commentId}`, { method: 'PUT', body: JSON.stringify({ content }) }),
  deleteComment: (commentId: string) => request(`/comments/${commentId}`, { method: 'DELETE' }),
  toggleLikeComment: (commentId: string) => request<{ liked: boolean; likes: string[] }>(`/comments/${commentId}/like`, { method: 'POST' }),
  toggleCommentReaction: (commentId: string, type: 'like' | 'love' | 'helpful') => 
    request<{ added: boolean; reactions: CommentReaction }>(`/comments/${commentId}/reaction`, { method: 'POST', body: JSON.stringify({ type }) }),
  pinComment: (commentId: string) => request<{ isPinned: boolean }>(`/comments/${commentId}/pin`, { method: 'POST' }),
  reportComment: (commentId: string) => request<{ reported: boolean }>(`/comments/${commentId}/report`, { method: 'POST' }),

  // Follow author network
  toggleFollowUser: (targetUserId: string) => request<{ followed: boolean; followersCount: number; followingCount: number }>(`/users/${targetUserId}/follow`, { method: 'POST' }),
  getLeaderboard: () => request<any[]>('/users/leaderboard'),

  // Notifications central
  getNotifications: () => request<AppNotification[]>('/notifications'),
  readAllNotifications: () => request('/notifications/read-all', { method: 'POST' }),
  readNotification: (id: string) => request(`/notifications/${id}/read`, { method: 'POST' }),

  // Security elements
  getSecurityLogs: () => request<any[]>('/users/security-logs'),
  toggle2FA: () => request<{ enabled: boolean }>('/users/toggle-2fa', { method: 'POST' }),

  // Archive historical post revisions version control
  getPostVersions: (postId: string) => request<PostVersion[]>(`/posts/${postId}/versions`),
  restorePostVersion: (postId: string, versionId: string) => request<Post>(`/posts/${postId}/restore`, { method: 'POST', body: JSON.stringify({ versionId }) }),

  // Dedicated Generative AI Hub helper proxy in Express
  runAiAction: (action: 'generateTitle' | 'suggestContent' | 'generateSummary' | 'checkGrammar' | 'getSeoTips' | 'suggestTags' | 'recommendRelated', data: any) => 
    request<{ text?: string; category?: string; tags?: string[]; relatedIds?: string[] }>('/gemini/action', { method: 'POST', body: JSON.stringify({ action, data }) }),

  // Administration enhancements
  getFlaggedComments: () => request<Comment[]>('/admin/moderation/comments'),
  approveComment: (commentId: string) => request(`/admin/comments/${commentId}/approve`, { method: 'POST' }),
  toggleUserVerification: (userId: string) => request<{ isVerified: boolean }>(`/admin/users/${userId}/verify`, { method: 'POST' }),

  // Admin controls
  getAnalytics: () => request<PlatformAnalytics>('/admin/analytics'),
  getUsers: () => request<any[]>('/admin/users'),
  updateUserRole: (userId: string, role: 'admin' | 'user') => 
    request(`/admin/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  deleteUser: (userId: string) => request(`/admin/users/${userId}`, { method: 'DELETE' })
};
