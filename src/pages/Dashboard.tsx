import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  PlusCircle, 
  Settings, 
  Bookmark, 
  TrendingUp, 
  BookOpen, 
  Edit3, 
  Trash2, 
  Eye, 
  HelpCircle, 
  RefreshCw, 
  Sparkles, 
  Lock,
  Files,
  ArrowRight,
  Plus,
  Award,
  Flame,
  Activity,
  History,
  Users,
  UserCheck,
  Check,
  BookMarked
} from 'lucide-react';
import { api, setAuth } from '../utils/api';
import { Post, User, PostVersion } from '../types';
import RichEditor from '../components/RichEditor';

interface DashboardProps {
  currentUser: User | null;
  onProfileUpdate: (updatedUser: User) => void;
  addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function Dashboard({ currentUser, onProfileUpdate, addNotification }: DashboardProps) {
  const location = useLocation();
  const state = location.state as { openWrite?: boolean } | null;

  // Active workspace tab: 'writer' | 'profile' | 'bookmarks' | 'network' | 'versions'
  const [activeTab, setActiveTab] = useState<'writer' | 'profile' | 'bookmarks' | 'network' | 'versions'>('writer');
  const [posts, setPosts] = useState<Post[]>([]);
  const [bookmarks, setBookmarks] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Profile Form States
  const [profName, setProfName] = useState(currentUser?.name || '');
  const [profEmail, setProfEmail] = useState(currentUser?.email || '');
  const [profImage, setProfImage] = useState(currentUser?.profileImage || '');

  // 2FA and Audit Logs Track flags
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(currentUser?.twoFactorEnabled || false);
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [leaderboardUsers, setLeaderboardUsers] = useState<any[]>([]);
  
  // Revisions tracking
  const [currentPostVersions, setCurrentPostVersions] = useState<PostVersion[]>([]);
  const [selectedPostForVersions, setSelectedPostForVersions] = useState<Post | null>(null);

  // Editor states (used for both New and Edit modes)
  const [isComposeOpen, setIsComposeOpen] = useState(!!state?.openWrite);
  const [editPostId, setEditPostId] = useState<string | null>(null); // null if new post

  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postCategory, setPostCategory] = useState('Tech');
  const [postTagsString, setPostTagsString] = useState('');
  const [postFeaturedImage, setPostFeaturedImage] = useState('');
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('published');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    if (!currentUser) return;
    try {
      setIsLoading(true);
      
      // Fetch authored posts status draft + published
      const mine = await api.getPosts({ authorId: currentUser.id, status: 'published' });
      const drafts = await api.getPosts({ authorId: currentUser.id, status: 'draft' });
      setPosts([...mine, ...drafts]);

      // Fetch bookmark resources
      const bms = await api.getBookmarks();
      setBookmarks(bms);
    } catch (e: any) {
      addNotification(e.message || 'Failed to retrieve metrics', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentUser]);

  // Shortcut check
  useEffect(() => {
    if (state?.openWrite) {
      setIsComposeOpen(true);
    }
  }, [state]);

  // Set Profile form on mount / change
  useEffect(() => {
    if (currentUser) {
      setProfName(currentUser.name);
      setProfEmail(currentUser.email);
      setProfImage(currentUser.profileImage);
      setTwoFactorEnabled(currentUser.twoFactorEnabled || false);

      const loadSecurityAndSocial = async () => {
        try {
          const [logs, users] = await Promise.all([
            api.getSecurityLogs(),
            api.getLeaderboard()
          ]);
          setSecurityLogs(logs);
          setLeaderboardUsers(users);
        } catch (e) {
          console.error("Failed loading corporate parameters", e);
        }
      };
      loadSecurityAndSocial();
    }
  }, [currentUser]);

  const handleToggle2FA = async () => {
    try {
      const res = await api.toggle2FA();
      setTwoFactorEnabled(res.enabled);
      addNotification(res.enabled ? "Multi-factor 2FA key successfully registered!" : "Multi-factor 2FA key purged", "info");
    } catch (e: any) {
      addNotification(e.message || "Failed changing auth mode", "error");
    }
  };

  const handleLoadVersions = async (post: Post) => {
    try {
      setSelectedPostForVersions(post);
      const list = await api.getPostVersions(post.id);
      setCurrentPostVersions(list);
      setActiveTab('versions');
    } catch (e: any) {
      addNotification(e.message || "Could not retrieve older revisions", "error");
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    if (!selectedPostForVersions) return;
    try {
      setIsSubmitting(true);
      const restored = await api.restorePostVersion(selectedPostForVersions.id, versionId);
      addNotification(`Successfully restored content version to: "${restored.title}"`, "success");
      
      // Update in local lists
      setPosts(prev => prev.map(p => p.id === restored.id ? restored : p));
      
      // Close out versions tab and return to list
      setActiveTab('writer');
      setSelectedPostForVersions(null);
    } catch (e: any) {
      addNotification(e.message || "Failed restoring archive version", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open creation workspace
  const handleOpenNewPost = () => {
    setEditPostId(null);
    setPostTitle('');
    setPostContent('');
    setPostExcerpt('');
    setPostCategory('Tech');
    setPostTagsString('');
    setPostFeaturedImage('');
    setPostStatus('published');
    setIsComposeOpen(true);
  };

  // Open modifier workspace loaded with existing attributes
  const handleOpenEditPost = (post: Post) => {
    setEditPostId(post.id);
    setPostTitle(post.title || '');
    setPostContent(post.content || '');
    setPostExcerpt(post.excerpt || '');
    setPostCategory(post.category || 'Tech');
    setPostTagsString(post.tags ? post.tags.join(', ') : '');
    setPostFeaturedImage(post.featuredImage || '');
    setPostStatus(post.status || 'published');
    setIsComposeOpen(true);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profName || !profEmail) {
      addNotification('Name and email parameters are required', 'error');
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await api.updateProfile({
        name: profName,
        email: profEmail,
        profileImage: profImage
      });
      // Save authenticated context profile
      onProfileUpdate(res.user);
      setAuth(res.token, res.user);
      addNotification('Profile demographics updated successfully', 'success');
    } catch (err: any) {
      addNotification(err.message || 'Profile save error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // New & Modify Article saving handler
  const handleSavePostCommit = async () => {
    if (!postTitle.trim() || !postContent.trim()) {
      addNotification('Title and content are required', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const tags = postTagsString.split(',').map(t => t.trim()).filter(Boolean);
      
      const payload: Partial<Post> = {
        title: postTitle,
        content: postContent,
        excerpt: postExcerpt || undefined,
        category: postCategory,
        tags,
        featuredImage: postFeaturedImage || undefined,
        status: postStatus
      };

      if (editPostId) {
        // Edit Mode
        const updated = await api.updatePost(editPostId, payload);
        addNotification(`Article "${updated.title}" updated!`, 'success');
      } else {
        // New Mode
        const created = await api.createPost(payload);
        addNotification(`Article "${created.title}" published!`, 'success');
      }

      setIsComposeOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      addNotification(err.message || 'Failed to save post', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePostClick = async (postId: string) => {
    if (!confirm('Are you absolutely certain you want to remove this post? Comments will be deleted.')) return;
    try {
      await api.deletePost(postId);
      addNotification('Post deleted successfully', 'success');
      fetchDashboardData();
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Lock className="h-12 w-12 text-red-500 mx-auto animate-pulse" />
          <h2 className="font-sans font-bold text-lg text-gray-900 dark:text-white">Dashboard Protected Bound</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Please sign in to access your custom creator dashboard workspace.</p>
        </div>
      </div>
    );
  }

  // Calculate high-fidelity metrics
  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = posts.reduce((sum, p) => sum + p.likes.length, 0);
  const draftsCount = posts.filter(p => p.status === 'draft').length;
  const publishedCount = posts.filter(p => p.status === 'published').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      
      {/* Dashboard Top Header area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-5">
        <div className="flex items-center space-x-3">
          <img
            src={currentUser.profileImage}
            alt={currentUser.name}
            className="h-14 w-14 rounded-full object-cover border border-gray-100 shadow-sm"
          />
          <div>
            <h1 className="font-sans font-black text-2xl text-gray-900 dark:text-white tracking-tight">{currentUser.name}</h1>
            <p className="text-xs text-gray-400">Dashboard metrics for contributor {currentUser.email}</p>
          </div>
        </div>

        {!isComposeOpen && (
          <button
            onClick={handleOpenNewPost}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-750 dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-gray-950 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition active:scale-95 flex-shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Compose Article</span>
          </button>
        )}
      </div>

      {/* Primary stats widget panel cards */}
      {!isComposeOpen && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 sm:gap-6">
          <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Cumulative views</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-gray-900 dark:text-white leading-none">{totalViews}</span>
              <Eye className="h-4 w-4 text-emerald-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-gray-855 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Publications</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-gray-900 dark:text-white leading-none">{publishedCount}</span>
              <span className="text-xs font-semibold text-emerald-600 font-mono">active</span>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-gray-855 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Draft Items</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-gray-950 dark:text-white leading-none">{draftsCount}</span>
              <span className="text-xs font-semibold text-amber-500 font-mono">wip</span>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-gray-855 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Upvotes</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-gray-950 dark:text-white leading-none">{totalLikes}</span>
              <TrendingUp className="h-4 w-4 text-indigo-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-gray-855 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Reputation</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-red-600 dark:text-red-400 leading-none">{currentUser.reputation || 0}</span>
              <Award className="h-4 w-4 text-red-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-gray-855 p-4 bg-white dark:bg-gray-900 space-y-1.5 shadow-sm">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Daily Streak</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-orange-600 dark:text-orange-400 leading-none">{currentUser.streakDays || 1}</span>
              <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
            </div>
          </div>
        </div>
      )}

      {/* Editor Space Workspace Layout */}
      {isComposeOpen ? (
        <div className="border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-3xl p-6 space-y-6 relative">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
            <div className="flex items-center space-x-2">
              <Edit3 className="h-5 w-5 text-indigo-500" />
              <h2 className="font-sans font-extrabold text-lg text-gray-900 dark:text-white">
                {editPostId ? 'Modular Article Editor' : 'Compose Beautiful Concept Draft'}
              </h2>
            </div>
            <button
              onClick={() => setIsComposeOpen(false)}
              className="py-1 px-3 border border-gray-200 dark:border-gray-800 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            >
              Close Editor
            </button>
          </div>

          <RichEditor
            title={postTitle}
            setTitle={setPostTitle}
            content={postContent}
            setContent={setPostContent}
            excerpt={postExcerpt}
            setExcerpt={setPostExcerpt}
            category={postCategory}
            setCategory={setPostCategory}
            tagsString={postTagsString}
            setTagsString={setPostTagsString}
            featuredImage={postFeaturedImage}
            setFeaturedImage={setPostFeaturedImage}
            status={postStatus}
            setStatus={setPostStatus}
            onSave={handleSavePostCommit}
            isSubmitting={isSubmitting}
            saveButtonText={editPostId ? "Save update ledger" : "Publish article live"}
          />
        </div>
      ) : (
        /* Regular Dashboard Area View */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
           {/* Quick Tab Select Panel column left */}
          <div className="lg:col-span-1 border border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-900 rounded-2xl h-fit overflow-hidden p-3 space-y-1.5 shadow-sm">
            <button
              onClick={() => setActiveTab('writer')}
              className={`w-full inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'writer'
                  ? 'bg-rose-50 text-rose-600 dark:bg-gray-800 dark:text-white'
                  : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/10'
              }`}
            >
              <Files className="h-4 w-4" />
              <span>Authored Posts ({posts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`w-full inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'bookmarks'
                  ? 'bg-rose-50 text-rose-600 dark:bg-gray-800 dark:text-white'
                  : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/10'
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span>Bookmarks ({bookmarks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('network')}
              className={`w-full inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'network'
                  ? 'bg-rose-50 text-rose-600 dark:bg-gray-800 dark:text-white'
                  : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/10'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Author Network</span>
            </button>

            {selectedPostForVersions && (
              <button
                onClick={() => setActiveTab('versions')}
                className={`w-full inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all border border-dashed border-rose-250 ${
                  activeTab === 'versions'
                    ? 'bg-rose-50 text-rose-600 dark:bg-gray-800 dark:text-white'
                    : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/10'
                }`}
              >
                <History className="h-4 w-4 text-rose-500" />
                <span className="truncate">Revisions: {selectedPostForVersions.title}</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'profile'
                  ? 'bg-rose-50 text-rose-600 dark:bg-gray-800 dark:text-white'
                  : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/10'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Modify Profile & 2FA</span>
            </button>
          </div>

          {/* Core active list workspace column right */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-indigo-605 space-y-2">
                <RefreshCw className="h-8 w-8 animate-spin" />
                <span className="font-mono text-xs">Unzipping index...</span>
              </div>
            ) : activeTab === 'writer' ? (
              /* Authored Posts loop manager */
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white">Active Post Catalog</h3>
                  <span className="text-xs text-gray-400 font-semibold">{posts.length} entries registered</span>
                </div>

                {posts.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
                    <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <h4 className="font-sans font-bold text-sm text-gray-900">Your post grid is currently clean</h4>
                    <p className="text-xs text-gray-500 mt-1">Begin writing your absolute masterpiece immediately!</p>
                    <button
                      onClick={handleOpenNewPost}
                      className="mt-4 px-3.5 py-2 inline-flex items-center space-x-1 text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg"
                    >
                      <span>Draft My First Post</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {posts.map(post => (
                      <div 
                        key={post.id} 
                        className="flex flex-col sm:flex-row sm:items-center justify-between border border-gray-100 dark:border-gray-850 rounded-2xl p-4 bg-white dark:bg-gray-900 hover:border-gray-250 hover:shadow-sm transition-all gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 font-semibold border border-indigo-100/40">{post.category}</span>
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              post.status === 'published' 
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20' 
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20'
                            }`}>
                              {post.status}
                            </span>
                          </div>
                          
                          <Link to={`/posts/${post.id}`}>
                            <h4 className="font-sans font-bold text-sm text-gray-900 dark:text-white hover:text-indigo-600 line-clamp-1">{post.title}</h4>
                          </Link>
                          
                          <p className="text-[10px] text-gray-450">
                            Saved on {new Date(post.createdAt).toLocaleDateString()} • {post.views} views • {post.likes.length} likes
                          </p>
                        </div>

                        {/* Modifying controls inline */}
                        <div className="flex items-center space-x-1 self-end sm:self-center">
                          <button
                            onClick={() => handleLoadVersions(post)}
                            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-gray-55 dark:hover:bg-gray-800 rounded-lg transition-colors border border-gray-100 dark:border-gray-850"
                            title="See historical document revisions"
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditPost(post)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-55 dark:hover:bg-gray-800 rounded-lg transition-colors border border-gray-100 dark:border-gray-850"
                            title="Edit this post attributes"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePostClick(post.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-55 dark:hover:bg-gray-800 rounded-lg transition-colors border border-gray-100 dark:border-gray-850"
                            title="Purge post globally"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeTab === 'profile' ? (
              /* User profile demographics modifications */
              <div className="space-y-6">
                <div className="border-b border-gray-100 dark:border-gray-805 pb-3">
                  <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white font-sans">Modify Profile Details</h3>
                  <p className="text-xs text-gray-500">Update workspace names, email indexes, and generate initials graphics</p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-xl">
                  {/* Avatar upload picture simulation */}
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-gray-404 uppercase tracking-widest">Profile Avatar Picture</label>
                    <div className="flex items-center space-x-4">
                      <img
                        src={profImage}
                        alt="Profile representation"
                        className="h-14 w-14 rounded-full object-cover border border-gray-200"
                      />
                      <div className="flex-1 space-y-1">
                        <input
                          type="text"
                          value={profImage}
                          onChange={(e) => setProfImage(e.target.value)}
                          placeholder="Paste custom secure picture url"
                          className="w-full text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-gray-800 dark:text-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => setProfImage(`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profName)}&radius=50&backgroundColor=f1f5f9,cbd5e1`)}
                          className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold hover:underline border-0 bg-transparent"
                        >
                          🔄 Generate initial initials geometric design
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-gray-405 uppercase tracking-widest">Registry Pen Name</label>
                      <input
                        type="text"
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        required
                        placeholder="Emma Watson"
                        className="w-full rounded-xl border border-gray-205 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-sm text-gray-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-gray-405 uppercase tracking-widest">Email Contact Index</label>
                      <input
                        type="email"
                        value={profEmail}
                        onChange={(e) => setProfEmail(e.target.value)}
                        required
                        placeholder="writer@blogsphere.com"
                        className="w-full rounded-xl border border-gray-205 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex justify-center items-center space-x-1.5 py-2 px-5 bg-black dark:bg-white text-white dark:text-black hover:bg-rose-600 dark:hover:bg-rose-500 hover:text-white text-xs font-bold rounded-full cursor-pointer shadow-sm transition disabled:opacity-40"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{isSubmitting ? 'Syncing...' : 'Save Profile Ledger'}</span>
                  </button>
                </form>

                {/* Secure Auth Management (2FA / Audit logs) */}
                <div className="border border-gray-100 dark:border-gray-850 rounded-2xl p-5 bg-gray-50/20 dark:bg-gray-950/20 space-y-4 max-w-xl mt-6">
                  <div className="flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-2">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white">Security & MFA Control</h4>
                      <p className="text-[10px] text-gray-400">Protect logins and keep sessions monitored</p>
                    </div>
                    <span className="px-2 py-0.5 text-[9px] font-mono bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-full font-bold">2FA Ready</span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Two-Factor Authenticator (2FA)</p>
                      <p className="text-[11px] text-gray-400">Challenge browser session access with custom mobile authentication keys.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggle2FA}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        twoFactorEnabled
                          ? 'bg-rose-600 text-white hover:bg-rose-700'
                          : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
                      }`}
                    >
                      {twoFactorEnabled ? '● Disable Multi-Factor' : 'Activate Multi-Factor'}
                    </button>
                  </div>

                  <div className="pt-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-rose-500 animate-pulse" /> Active Session Access Audit
                    </p>
                    <div className="space-y-1.5">
                      {securityLogs.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">No access audits indexed</p>
                      ) : (
                        securityLogs.map((log, i) => (
                          <div key={i} className="flex justify-between items-center text-[10px] font-mono p-2 border border-black/5 dark:border-white/5 bg-white dark:bg-[#161615] rounded-xl">
                            <div>
                              <span className="font-bold text-gray-800 dark:text-gray-200">{log.device}</span>
                              <span className="text-gray-400 block">{log.ip} • {log.location}</span>
                            </div>
                            <span className="text-gray-400 text-right font-semibold">{new Date(log.date).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </div>
            ) : activeTab === 'bookmarks' ? (
              /* Bookmarks list visualization */
              <div className="space-y-4">
                <div className="border-b border-gray-100 dark:border-gray-805 pb-3">
                  <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white font-sans">Saved Bookmarks Catalog</h3>
                  <p className="text-xs text-gray-550">Quick-link access to bookmarked content contributions</p>
                </div>

                {bookmarks.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Bookmark className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">You have no active bookmarked bookmarks. Back on home grids, tap bookmark indicators to save!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {bookmarks.map(post => (
                      <div 
                        key={post.id} 
                        className="rounded-2xl border border-gray-101 dark:border-gray-850 p-4 bg-white dark:bg-gray-905 flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <span className="font-mono text-[9px] text-rose-700 font-bold uppercase">{post.category}</span>
                          <Link to={`/posts/${post.id}`}>
                            <h4 className="font-sans font-extrabold text-sm text-gray-900 dark:text-white hover:text-rose-600 line-clamp-1">{post.title}</h4>
                          </Link>
                          <p className="text-[11px] text-gray-450 line-clamp-2">{post.excerpt}</p>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-gray-400 mt-4 border-t border-dashed border-gray-100 pt-2.5">
                          <span>by {post.authorName}</span>
                          <Link to={`/posts/${post.id}`} className="text-rose-600 font-bold hover:underline">Read Now</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeTab === 'network' ? (
              /* Community network authoring lists */
              <div className="space-y-4">
                <div className="border-b border-gray-100 dark:border-gray-805 pb-2">
                  <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white font-sans">Author Connections Catalog</h3>
                  <p className="text-xs text-gray-500">Track and follow authors, view verified credentials, and compare reputation metrics.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {leaderboardUsers.map((author) => {
                    const isSelf = author.id === currentUser.id;
                    return (
                      <div key={author.id} className="rounded-2xl border border-gray-100 dark:border-gray-850 p-4 bg-white dark:bg-gray-900 flex justify-between items-center">
                        <div className="flex items-center space-x-3 min-w-0">
                          <img
                            src={author.profileImage}
                            alt={author.name}
                            className="h-10 w-10 rounded-full object-cover border border-black/5"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              <span className="font-sans font-bold text-xs truncate block text-gray-900 dark:text-white">
                                {author.name} {isSelf && " (You)"}
                              </span>
                              {author.isVerified && (
                                <span className="inline-flex items-center text-[9px] bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400 font-bold px-1 rounded">
                                  ✓ Verified
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-400 block font-semibold">{author.postsCount} posts publication</span>
                            
                            {/* Badges items inline */}
                            {author.badges && author.badges.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {author.badges.slice(0, 2).map((b: string, idx: number) => (
                                  <span key={idx} className="inline-block text-[8px] font-bold bg-[#1a1a1a] text-white rounded px-1">{b}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right space-y-1">
                          <p className="text-[11px] font-black text-rose-600 dark:text-rose-400 font-mono">
                            {author.reputation} pts
                          </p>
                          <p className="text-[9px] text-gray-450 uppercase font-bold tracking-wider">Reputation</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Version History roll-back panel elements */
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-805 pb-3">
                  <div>
                    <h3 className="font-sans font-black text-sm text-gray-900 dark:text-white">Historical Revisions Ledger</h3>
                    <p className="text-[11px] text-gray-100/60 font-mono">Target: {selectedPostForVersions?.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('writer');
                      setSelectedPostForVersions(null);
                    }}
                    className="text-xs font-bold text-gray-400 hover:text-editorial-charcoal dark:hover:text-white"
                  >
                    Back to Catalog
                  </button>
                </div>

                <div className="space-y-3">
                  {currentPostVersions.length === 0 ? (
                    <div className="py-12 border border-dashed border-black/5 rounded-2xl text-center text-xs text-gray-400">
                      No older content revisions indexed for this post yet. Make changes to automatically save version versions.
                    </div>
                  ) : (
                    currentPostVersions.map((version) => (
                      <div key={version.id} className="border border-gray-100 dark:border-gray-850 rounded-2xl p-4 bg-white dark:bg-gray-900 flex justify-between items-start gap-4">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-mono bg-[#1a1a1a] text-white dark:bg-white dark:text-black py-0.5 px-1.5 rounded-md font-extrabold uppercase">
                              REVISION {version.id.substring(4, 8)}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(version.updatedAt).toLocaleDateString()} at {new Date(version.updatedAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-editorial-charcoal dark:text-editorial-cream">{version.title}</h4>
                          <p className="text-[11px] text-gray-400 line-clamp-2 italic">“{version.excerpt || version.content?.substring(0, 140)}...”</p>
                        </div>

                        <button
                          onClick={() => handleRestoreVersion(version.id)}
                          disabled={isSubmitting}
                          className="px-3 py-1.5 text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-40"
                        >
                          Rollback Draft
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
