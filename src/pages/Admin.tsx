import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  Users, 
  FileText, 
  MessageSquare, 
  Trash2, 
  UserCheck, 
  BarChart2, 
  TrendingUp, 
  RefreshCw, 
  Lock,
  Compass,
  Sparkles,
  Search,
  Eye
} from 'lucide-react';
import { api } from '../utils/api';
import { User, Post, PlatformAnalytics } from '../types';

interface AdminProps {
  currentUser: User | null;
  addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function Admin({ currentUser, addNotification }: AdminProps) {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [postsList, setPostsList] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [adminViewTab, setAdminViewTab] = useState<'analytics' | 'users' | 'posts'>('analytics');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAdminMaterials = async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      setIsLoading(true);
      
      // Get core analytics summaries
      const stats = await api.getAnalytics();
      setAnalytics(stats);

      // Get users list
      const usersRes = await api.getUsers();
      setUsersList(usersRes);

      // Get all posts including drafts
      const postsRes = await api.getPosts({ status: 'published' });
      const draftsRes = await api.getPosts({ status: 'draft' });
      setPostsList([...postsRes, ...draftsRes]);

    } catch (err: any) {
      addNotification(err.message || 'Unauthorized administration requests', 'error');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminMaterials();
  }, [currentUser]);

  // Adjust role handler
  const handleToggleRole = async (userId: string, currentRole: 'admin' | 'user') => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    if (userId === currentUser?.id) {
      addNotification('You cannot adjust your own administration roles', 'error');
      return;
    }
    try {
      setIsSubmitting(true);
      await api.updateUserRole(userId, nextRole);
      setUsersList(prev => prev.map(u => u.id === userId ? { ...u, role: nextRole } : u));
      addNotification(`User role adjusted to "${nextRole}"`, 'success');
    } catch (e: any) {
      addNotification(e.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Moderator Deletion of standard account records
  const handleDeleteUser = async (userId: string) => {
    if (userId === 'u-admin' || userId === currentUser?.id) {
      addNotification('Removal of primary administrator blocked', 'error');
      return;
    }
    if (!confirm('Are you absolutely certain you want to delete this user? Their posts and comment history will be deleted.')) return;
    try {
      setIsSubmitting(true);
      await api.deleteUser(userId);
      setUsersList(prev => prev.filter(u => u.id !== userId));
      setPostsList(prev => prev.filter(p => p.authorId !== userId));
      addNotification('User and associated materials removed', 'success');
      // Refresh analytics
      const stats = await api.getAnalytics();
      setAnalytics(stats);
    } catch (e: any) {
      addNotification(e.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Master Content moderation deletion of articles
  const handleDeletePostMock = async (postId: string) => {
    if (!confirm('Inappropriate Content Action: Purge this article from database index?')) return;
    try {
      setIsSubmitting(true);
      await api.deletePost(postId);
      setPostsList(prev => prev.filter(p => p.id !== postId));
      addNotification('Post and comment thread purged globally', 'success');
      // Refresh analytics
      const stats = await api.getAnalytics();
      setAnalytics(stats);
    } catch (e: any) {
      addNotification(e.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Lock className="h-12 w-12 text-red-500 mx-auto animate-bounce" />
          <h2 className="font-sans font-bold text-lg text-gray-900 dark:text-white">Access Violation Protection</h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">This diagnostic administration console is restricted exclusively to validated platform moderators with "admin" credentials.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      
      {/* Console Top Header area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-650 rounded-2xl">
            <ShieldAlert className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <h1 className="font-sans font-black text-2xl text-gray-950 dark:text-white tracking-tight">App Moderation Suite</h1>
            <p className="text-xs text-gray-400">Manage platform users, purge content, and audit raw database analytics files.</p>
          </div>
        </div>

        {/* Quick select tabs inside admin page */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-900 p-1 rounded-xl w-fit flex-shrink-0 self-start sm:self-center">
          <button
            onClick={() => setAdminViewTab('analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              adminViewTab === 'analytics'
                ? 'bg-white dark:bg-gray-800 text-gray-950 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            Analytics
          </button>
          <button
            onClick={() => setAdminViewTab('users')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              adminViewTab === 'users'
                ? 'bg-white dark:bg-gray-800 text-gray-950 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            Users ({usersList.length})
          </button>
          <button
            onClick={() => setAdminViewTab('posts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              adminViewTab === 'posts'
                ? 'bg-white dark:bg-gray-800 text-gray-950 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-950'
            }`}
          >
            Posts ({postsList.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-indigo-500 space-y-2">
          <RefreshCw className="h-8 w-8 animate-spin" />
          <span className="font-mono text-xs">Accessing db.json indices...</span>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* A. Analytics Dashboard */}
          {adminViewTab === 'analytics' && analytics && (
            <div className="space-y-8 animate-fadeIn">
              {/* Aggregated Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-6 bg-white dark:bg-gray-901 space-y-1">
                  <span className="text-xs text-gray-400 font-bold block uppercase tracking-wider">Posts Hosted</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">{analytics.totalPosts}</span>
                    <FileText className="h-4 w-4 text-indigo-500" />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-6 bg-white dark:bg-gray-901 space-y-1">
                  <span className="text-xs text-gray-400 font-bold block uppercase tracking-wider">Registered Accounts</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">{analytics.totalUsers}</span>
                    <Users className="h-4 w-4 text-sky-500" />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-6 bg-white dark:bg-gray-901 space-y-1">
                  <span className="text-xs text-gray-400 font-bold block uppercase tracking-wider">Cumulative annotations</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">{analytics.totalComments}</span>
                    <MessageSquare className="h-4 w-4 text-emerald-500" />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-6 bg-white dark:bg-gray-901 space-y-1">
                  <span className="text-xs text-gray-400 font-bold block uppercase tracking-wider">Total raw views</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">{analytics.totalViews}</span>
                    <TrendingUp className="h-4 w-4 text-purple-500 animate-bounce" />
                  </div>
                </div>
              </div>

              {/* Graphic charts representing density metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Left hand: Views by Categories vertical chart layout */}
                <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 space-y-4">
                  <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white inline-flex items-center space-x-1.5">
                    <Compass className="h-4 w-4 text-indigo-500" />
                    <span>Visual view densities across categories</span>
                  </h3>
                  
                  <div className="space-y-4 pt-2">
                    {Object.entries(analytics.viewsByCategory).map(([cat, count]) => {
                      // Width calculation percentage
                      const values = Object.values(analytics.viewsByCategory) as number[];
                      const maxViews = Math.max(...values, 1);
                      const percent = Math.min(100, Math.ceil(((count as number) / maxViews) * 100));

                      return (
                        <div key={cat} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-gray-700 dark:text-gray-305">
                            <span>{cat} Category</span>
                            <span>{count} reads ({percent}%)</span>
                          </div>
                          
                          <div className="w-full bg-gray-150 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
                            <div 
                              className="bg-indigo-600 dark:bg-cyan-500 h-full rounded-full transition-all duration-500" 
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right hand: Popular Tags index listed */}
                <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 space-y-4">
                  <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white inline-flex items-center space-x-1.5">
                    <TrendingUp className="h-4 w-4 text-cyan-500" />
                    <span>Trending Tags Metrics Tracker</span>
                  </h3>

                  <div className="flex flex-col space-y-2.5 pt-2">
                    {analytics.popularTags.map(({ tag, count }) => (
                      <div key={tag} className="flex justify-between items-center text-xs p-2.5 bg-gray-50 dark:bg-gray-950/20 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-950/60 transition-colors">
                        <span className="font-mono text-gray-800 dark:text-gray-250 font-bold">#{tag}</span>
                        <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-cyan-405 font-mono text-[10px] px-2 py-0.5 rounded-lg border border-indigo-150/30">
                          {count} publications
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* B. Users list management */}
          {adminViewTab === 'users' && (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm animate-fadeIn">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-sans font-bold text-sm text-gray-905 dark:text-white">User Administration ledger</h3>
                <p className="text-[11px] text-gray-400">Total registered user profiles: {usersList.length}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead className="bg-gray-50 dark:bg-gray-950/40 text-gray-450 uppercase tracking-widest font-bold">
                    <tr>
                      <th className="p-4">Profile Account</th>
                      <th className="p-4">Authorization Role</th>
                      <th className="p-4">Joined Sandbox</th>
                      <th className="p-4 text-right">Actions Dashboard</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                    {usersList.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-950/15 transition-colors">
                        <td className="p-4 flex items-center space-x-3">
                          <img
                            src={user.profileImage}
                            alt={user.name}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white truncate max-w-[150px]">{user.name}</p>
                            <p className="text-[10px] text-gray-400">{user.email}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            user.role === 'admin'
                              ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                              : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4 text-gray-500 font-mono text-[10px]">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            {/* Role Toggle */}
                            <button
                              onClick={() => handleToggleRole(user.id, user.role)}
                              disabled={isSubmitting || user.id === currentUser?.id}
                              className="inline-flex items-center space-x-0.5 py-1 px-2 border border-gray-200 dark:border-gray-800 rounded-lg hover:border-indigo-600 dark:hover:border-cyan-405 text-[11px] font-medium text-gray-600 dark:text-gray-300 disabled:opacity-40 select-none"
                              title="Toggle admin parameters"
                            >
                              <UserCheck className="h-3 w-3 text-indigo-500" />
                              <span>Toggle Role</span>
                            </button>

                            {/* Purge user profiles */}
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={isSubmitting || user.id === 'u-admin' || user.id === currentUser?.id}
                              className="p-1 px-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 disabled:opacity-40"
                              title="Purge user profiles"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* C. Master Posts Control lists */}
          {adminViewTab === 'posts' && (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm animate-fadeIn">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-sans font-bold text-sm text-gray-905 dark:text-white">Master Content moderation console</h3>
                <p className="text-[11px] text-gray-400">Total articles tracked: {postsList.length}</p>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-850">
                {postsList.length === 0 ? (
                  <p className="text-center py-10 text-gray-400">No blog posts registered yet.</p>
                ) : (
                  postsList.map(post => {
                    const wordCount = post.content ? post.content.split(/\s+/).length : 0;
                    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

                    return (
                      <div key={post.id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-955 transition-colors gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-cyan-405 font-semibold font-mono uppercase">{post.category}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${post.status === 'published' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/15' : 'bg-red-50 text-red-700 dark:bg-red-950/15'}`}>{post.status}</span>
                          </div>

                          <Link to={`/posts/${post.id}`}>
                            <h4 className="text-sm font-bold text-gray-900 dark:text-white hover:text-indigo-600 line-clamp-1">{post.title}</h4>
                          </Link>

                          <p className="text-[10px] text-gray-400">
                            by <span className="font-semibold text-gray-750 dark:text-gray-300">{post.authorName}</span> • {post.views} Views • {readingTime} min read
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Link 
                            to={`/posts/${post.id}`} 
                            className="inline-flex items-center text-[10px] font-bold text-indigo-600 dark:text-cyan-405 px-2.5 py-1.5 bg-indigo-50 dark:bg-gray-800 rounded-lg hover:underline"
                          >
                            Read Content
                          </Link>
                          
                          <button
                            onClick={() => handleDeletePostMock(post.id)}
                            disabled={isSubmitting}
                            className="p-1 px-2 border border-red-150 dark:border-red-950 text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-40"
                            title="Moderation purge"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
