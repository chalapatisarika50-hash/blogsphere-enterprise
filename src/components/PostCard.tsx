import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Eye, Clock, Bookmark, ArrowRight } from 'lucide-react';
import { Post } from '../types';

interface PostCardProps {
  key?: any;
  post: Post;
  currentUserId?: string;
  onLikeToggle?: (postId: string) => void;
  onBookmarkToggle?: (postId: string) => void;
  isBookmarked?: boolean;
}

export default function PostCard({ 
  post, 
  currentUserId, 
  onLikeToggle, 
  onBookmarkToggle,
  isBookmarked = false
}: PostCardProps) {
  
  // Calculate reading time
  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const likedByMe = currentUserId ? post.likes.includes(currentUserId) : false;

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onLikeToggle) {
      onLikeToggle(post.id);
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onBookmarkToggle) {
      onBookmarkToggle(post.id);
    }
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] shadow-sm hover:shadow-md transition-all duration-300">
      {/* Article Featured Thumbnail */}
      <Link to={`/posts/${post.id}`} className="relative block aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={post.featuredImage}
          alt={post.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center rounded-none bg-black text-white dark:bg-white dark:text-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest shadow-sm">
            {post.category}
          </span>
        </div>
      </Link>

      {/* Content body layout */}
      <div className="flex flex-1 flex-col p-5 sm:p-6 justify-between">
        <div className="flex-1">
          {/* Header Author Line */}
          <div className="flex items-center space-x-2 text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 font-semibold">
            <img
              src={post.authorImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80"}
              alt={post.authorName}
              className="h-5 w-5 rounded-full object-cover border border-black/5 dark:border-white/5"
            />
            <span className="text-editorial-charcoal dark:text-editorial-cream truncate font-bold">{post.authorName}</span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>

          {/* Heading title */}
          <Link to={`/posts/${post.id}`} className="block">
            <h3 className="font-serif font-bold text-xl leading-snug text-editorial-charcoal dark:text-editorial-cream line-clamp-2 hover:text-rose-600 dark:hover:text-rose-450 transition-colors">
              {post.title}
            </h3>
          </Link>

          {/* Excerpt text description */}
          <p className="mt-2.5 text-sm text-editorial-charcoal/70 dark:text-editorial-cream/70 line-clamp-3 leading-relaxed">
            {post.excerpt}
          </p>

          {/* Tags */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map(tag => (
              <span 
                key={tag} 
                className="inline-block font-mono text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 dark:text-white/40 bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-sm"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Metrics Panel */}
        <div className="mt-6 flex items-center justify-between border-t border-black/5 dark:border-white/5 pt-4 text-[11px] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider">
          <div className="flex items-center space-x-3">
            {/* Likes control */}
            <button
              onClick={handleLike}
              disabled={!currentUserId}
              className={`flex items-center space-x-1 transition-colors ${
                likedByMe 
                  ? 'text-rose-600 font-bold' 
                  : 'hover:text-rose-650 text-gray-405 dark:text-gray-500'
              }`}
              title={currentUserId ? "Like this post" : "Log in to like posts"}
            >
              <Heart className={`h-3.5 w-3.5 ${likedByMe ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span>{post.likes.length}</span>
            </button>

            {/* Views metric */}
            <div className="flex items-center space-x-1 text-gray-450 dark:text-gray-500" title="Total view count">
              <Eye className="h-3.5 w-3.5" />
              <span>{post.views}</span>
            </div>

            {/* Read estimation */}
            <div className="flex items-center space-x-1 text-gray-450 dark:text-gray-500" title="Estimated reading time">
              <Clock className="h-3.5 w-3.5" />
              <span>{readingTime}m</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Bookmark */}
            {onBookmarkToggle && (
              <button
                onClick={handleBookmark}
                disabled={!currentUserId}
                className={`p-1 rounded-md transition-colors ${
                  isBookmarked
                    ? 'text-amber-500'
                    : 'text-gray-450 hover:text-amber-550 dark:text-gray-500'
                }`}
                title={currentUserId ? "Bookmark post" : "Log in to bookmark"}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
              </button>
            )}

            {/* Read full article inline shortcut indicator */}
            <Link 
              to={`/posts/${post.id}`}
              className="inline-flex items-center space-x-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-bold hover:underline"
            >
              <span>Read</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
