import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Bookmark, 
  Calendar, 
  Eye, 
  Clock, 
  ArrowLeft, 
  Share2, 
  Twitter, 
  Facebook, 
  Linkedin, 
  RefreshCw, 
  BookOpen, 
  ChevronRight,
  User as UserIcon,
  Check
} from 'lucide-react';
import { api } from '../utils/api';
import { Post, Comment, User } from '../types';
import CommentSection from '../components/CommentSection';

interface PostDetailProps {
  currentUser: User | null;
  addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function PostDetail({ currentUser, addNotification }: PostDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPostContent = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      
      // Get single post (increments views automatically)
      const data = await api.getPost(id);
      setPost(data);

      // Get related posts (same category, excludes current post)
      const feed = await api.getPosts({ category: data.category });
      setRelatedPosts(feed.filter(p => p.id !== id).slice(0, 3));

      // Get comments
      const thread = await api.getComments(id);
      setComments(thread);

      // Bookmark status
      if (currentUser) {
        const bookmarks = await api.getBookmarks();
        setIsBookmarked(bookmarks.some(p => p.id === id));
      }
    } catch (e: any) {
      addNotification(e.message || 'Failure retrieving post layout', 'error');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPostContent();
    window.scrollTo(0, 0);
  }, [id, currentUser]);

  // Social share mock copy actions
  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    addNotification('Shorturl copied to clipboard!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const sharePlaceholder = (platform: string) => {
    addNotification(`Opened ${platform} sharing intent!`, 'info');
  };

  // Upvote actions
  const handleLikeClick = async () => {
    if (!currentUser || !post) {
      addNotification('Please log in to like this post', 'info');
      return;
    }
    try {
      const res = await api.toggleLikePost(post.id);
      setPost(prev => prev ? { ...prev, likes: res.likes } : null);
      addNotification(res.liked ? 'Upvoted this post' : 'Removed upvote', 'success');
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  // Bookmark actions
  const handleBookmarkClick = async () => {
    if (!currentUser || !post) {
      addNotification('Please log in to bookmark this post', 'info');
      return;
    }
    try {
      const res = await api.toggleBookmark(post.id);
      setIsBookmarked(res.bookmarked);
      addNotification(res.bookmarked ? 'Post bookmarked' : 'Bookmark removed', 'success');
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  // Comments Operations Handlers
  const handleAddComment = async (content: string, parentCommentId: string | null) => {
    if (!post) return;
    try {
      const added = await api.addComment(post.id, { content, parentCommentId });
      // Prepend or Append onto current comment list
      setComments(prev => [...prev, added]);
      addNotification('Comment posted successfully', 'success');
    } catch (err: any) {
      addNotification(err.message || 'Failed to submit comment', 'error');
    }
  };

  const handleEditComment = async (commentId: string, content: string) => {
    try {
      const updated = await api.updateComment(commentId, content);
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, content: updated.content } : c));
      addNotification('Comment modified', 'success');
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await api.deleteComment(commentId);
      // Remove from frontend state
      setComments(prev => prev.filter(c => c.id !== commentId));
      addNotification('Comment removed from discussion thread', 'success');
    } catch (err: any) {
      addNotification(err.message || 'Deletes failed', 'error');
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const res = await api.toggleLikeComment(commentId);
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, likes: res.likes } : c));
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-rose-600 dark:text-rose-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin" />
        <span className="font-mono text-xs tracking-widest uppercase font-bold">Synchronizing Content Ledger...</span>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-20 bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 p-12">
        <BookOpen className="h-12 w-12 text-rose-600 mx-auto mb-3" />
        <h2 className="font-serif font-bold text-xl text-editorial-charcoal dark:text-editorial-cream">Article not found</h2>
        <Link to="/" className="text-xs font-bold uppercase tracking-widest text-rose-600 hover:underline mt-4 inline-block">Back to Landing Area</Link>
      </div>
    );
  }

  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const hasLiked = currentUser ? post.likes.includes(currentUser.id) : false;

  return (
    <div className="py-8 space-y-8">
      
      {/* 1. Upper Actions Line */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link 
          to="/" 
          className="inline-flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/60 dark:text-white/60 hover:text-rose-600 dark:hover:text-rose-455 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Feed list</span>
        </Link>
      </div>

      {/* 2. Page Main Grid Content Wrapper */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Left: Rich Reading Article View */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Cover and header headers */}
            <article className="bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 rounded-none overflow-hidden shadow-sm p-6 sm:p-10 space-y-8">
              
              <div className="space-y-4">
                {/* Category tag and reading stats */}
                <span className="inline-block px-3 py-1 bg-black text-white dark:bg-white dark:text-black text-[9px] font-bold uppercase tracking-wider rounded-none">
                  {post.category}
                </span>

                <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-5xl text-editorial-charcoal dark:text-editorial-cream leading-[1.15] mt-2">
                  {post.title}
                </h1>

                {/* Author card meta stats items */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 border-y border-black/10 dark:border-white/10 py-4 font-semibold">
                  <div className="flex items-center space-x-2">
                    <img
                      src={post.authorImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80"}
                      alt={post.authorName}
                      className="h-7 w-7 rounded-full object-cover border border-black/5 dark:border-white/5"
                    />
                    <div>
                      <p className="font-bold text-editorial-charcoal dark:text-editorial-cream leading-none">{post.authorName}</p>
                      <p className="text-[9px] text-[#1A1A1A]/40 dark:text-white/40 mt-1 uppercase tracking-widest">Contributor</p>
                    </div>
                  </div>

                  <span className="hidden sm:inline opacity-30">•</span>

                  <span className="inline-flex items-center">
                    <Calendar className="h-3.5 w-3.5 mr-1 text-[#1A1A1A]/40 dark:text-white/45" />
                    {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>

                  <span className="inline-flex items-center">
                    <Eye className="h-3.5 w-3.5 mr-1 text-[#1A1A1A]/40 dark:text-white/45" />
                    {post.views} views
                  </span>

                  <span className="inline-flex items-center">
                    <Clock className="h-3.5 w-3.5 mr-1 text-[#1A1A1A]/40 dark:text-white/45" />
                    {readingTime} min read
                  </span>
                </div>
              </div>

              {/* Cover Image */}
              <div className="aspect-[21/9] w-full rounded-none overflow-hidden bg-gray-50 dark:bg-gray-800 border border-black/10 dark:border-white/10">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Rich Body Content of Post */}
              {/* Uses literal prose styles, parsing standard code block formatting easily */}
              <div className="font-serif text-base sm:text-lg leading-relaxed text-editorial-charcoal/85 dark:text-editorial-cream/85 whitespace-pre-wrap space-y-6 max-w-4xl tracking-normal">
                {post.content}
              </div>

              {/* Interactive Interaction Footer controls */}
              <div className="flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-6">
                <div className="flex items-center space-x-3">
                  {/* Likes button */}
                  <button
                    onClick={handleLikeClick}
                    className={`inline-flex items-center space-x-1.5 py-2 px-4 rounded-none border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      hasLiked
                        ? 'bg-rose-50 border-rose-200 text-rose-600 font-bold dark:bg-rose-950/20'
                        : 'bg-white border-black/10 text-editorial-charcoal hover:text-rose-600 dark:bg-[#161615] dark:border-white/10'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${hasLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                    <span>{post.likes.length} upvotes</span>
                  </button>

                  <button
                    onClick={handleBookmarkClick}
                    className={`inline-flex items-center space-x-1.5 py-2 px-3 rounded-none border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-50 border-amber-200 text-amber-500 dark:bg-amber-950/20'
                        : 'bg-white border-black/10 text-editorial-charcoal hover:text-amber-550 dark:bg-[#161615] dark:border-white/10'
                    }`}
                    title="Toggle Save/Bookmark"
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
                  </button>
                </div>

                {/* Social widgets panel share indicators */}
                <div className="flex items-center space-x-1.5 text-xs">
                  <span className="text-gray-400 font-bold uppercase tracking-widest text-[9px] hidden sm:inline">Share:</span>
                  
                  <button 
                    onClick={copyShareLink} 
                    className="p-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-none text-editorial-charcoal dark:text-editorial-cream transition"
                    title="Copy direct share url"
                  >
                    {copiedLink ? <Check className="h-4 w-4 text-green-500" /> : <Share2 className="h-4 w-4" />}
                  </button>
                  <button 
                    onClick={() => sharePlaceholder('Twitter')}
                    className="p-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-none text-sky-400"
                  >
                    <Twitter className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => sharePlaceholder('Facebook')}
                    className="p-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-none text-blue-600"
                  >
                    <Facebook className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => sharePlaceholder('LinkedIn')}
                    className="p-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-none text-[#1A1A1A]/65 dark:text-white/65"
                  >
                    <Linkedin className="h-4 w-4" />
                  </button>
                </div>
              </div>

            </article>

            {/* Embedded Active Comment section */}
            <div className="bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 rounded-none p-6 sm:p-10">
              <CommentSection
                comments={comments}
                currentUserId={currentUser?.id}
                onAddComment={handleAddComment}
                onEditComment={handleEditComment}
                onDeleteComment={handleDeleteComment}
                onLikeComment={handleLikeComment}
                adminRole={currentUser?.role === 'admin'}
              />
            </div>

          </div>

          {/* Right sidebar recommendation grid column */}
          <div className="space-y-6">
            <div className="rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] p-5 space-y-4">
              <h4 className="font-serif font-bold text-sm text-editorial-charcoal dark:text-editorial-cream border-b border-black/5 dark:border-white/5 pb-2 flex items-center space-x-1.5">
                <BookOpen className="h-4 w-4 text-rose-600" />
                <span>Related Essays</span>
              </h4>

              {relatedPosts.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">No companion posts registered in category "{post.category}" yet.</p>
              ) : (
                <div className="space-y-4">
                  {relatedPosts.map(related => (
                    <div key={related.id} className="group space-y-1.5 border-b border-dashed border-black/5 dark:border-white/5 pb-3 last:border-0 last:pb-0">
                      <span className="font-mono text-[9px] text-rose-600 dark:text-rose-455 font-bold uppercase">{related.category}</span>
                      <Link to={`/posts/${related.id}`} className="block">
                        <h5 className="font-serif font-bold text-xs leading-snug text-editorial-charcoal dark:text-editorial-cream hover:underline line-clamp-2">
                          {related.title}
                        </h5>
                      </Link>
                      <p className="text-[10px] text-gray-405 inline-flex items-center">
                        <span>by {related.authorName}</span>
                        <span className="mx-1">•</span>
                        <span>{related.views} views</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick profile author details box */}
            <div className="rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] p-5 space-y-3 text-center">
              <img
                src={post.authorImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                alt={post.authorName}
                className="h-12 w-12 rounded-full object-cover mx-auto border border-black/5 dark:border-white/5"
              />
              <h5 className="font-serif font-bold text-sm text-editorial-charcoal dark:text-editorial-cream">{post.authorName}</h5>
              <p className="text-[11px] font-serif italic text-editorial-charcoal/60 dark:text-editorial-cream/60 leading-relaxed">
                Contributing writer and observer shaping elegant perspectives across the {post.category} space.
              </p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
