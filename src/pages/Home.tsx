import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Compass, TrendingUp, RefreshCw, ChevronLeft, ChevronRight, BookOpen, Clock, Eye, Sparkles } from 'lucide-react';
import { api } from '../utils/api';
import { Post, User } from '../types';
import PostCard from '../components/PostCard';

const CATEGORIES = ['All', 'Tech', 'Design', 'Productivity', 'Writing', 'Marketing', 'Lifestyle', 'General'];

interface HomeProps {
  currentUser: User | null;
  addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function Home({ currentUser, addNotification }: HomeProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchCategory = searchParams.get('category') || 'All';
  const searchTag = searchParams.get('tag') || '';

  const [posts, setPosts] = useState<Post[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'views' | 'popular'
  const [isLoading, setIsLoading] = useState(true);

  // Pagination state variables
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  // Retrieve blog indices
  const fetchBlogData = async () => {
    try {
      setIsLoading(true);
      
      // Get trending posts
      const trend = await api.getPosts({ sortBy: 'popular' });
      setTrendingPosts(trend.slice(0, 3));

      // Get regular filtered posts
      const filtCategory = searchCategory === 'All' ? undefined : searchCategory;
      const termPost = await api.getPosts({
        search: searchQuery || undefined,
        category: filtCategory,
        tag: searchTag || undefined,
        sortBy: sortBy,
        status: 'published'
      });
      setPosts(termPost);

      // Get user bookmarked list if authenticated
      if (currentUser) {
        const bms = await api.getBookmarks();
        setBookmarks(bms.map(p => p.id));
      }
    } catch (e: any) {
      addNotification(e.message || 'Failed to fetch content index', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogData();
    setCurrentPage(1); // Reset page on filter changes
  }, [searchCategory, searchTag, sortBy, currentUser]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBlogData();
    setCurrentPage(1);
  };

  // Upvote triggering on grid items
  const handleLikeToggle = async (postId: string) => {
    if (!currentUser) {
      addNotification('Please log in to upvote and like posts', 'info');
      return;
    }
    try {
      const result = await api.toggleLikePost(postId);
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, likes: result.likes };
        }
        return p;
      }));
      setTrendingPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, likes: result.likes };
        }
        return p;
      }));
      addNotification(result.liked ? 'Added post upvote' : 'Removed post upvote', 'success');
    } catch (err: any) {
      addNotification(err.message || 'Action unsuccessful', 'error');
    }
  };

  // Bookmark toggling
  const handleBookmarkToggle = async (postId: string) => {
    if (!currentUser) {
      addNotification('Please log in to add bookmark shortcuts', 'info');
      return;
    }
    try {
      const res = await api.toggleBookmark(postId);
      if (res.bookmarked) {
        setBookmarks(prev => [...prev, postId]);
        addNotification('Article added to bookmarked list', 'success');
      } else {
        setBookmarks(prev => prev.filter(id => id !== postId));
        addNotification('Bookmark removed', 'success');
      }
    } catch (err: any) {
      addNotification(err.message, 'error');
    }
  };

  // Category search utility
  const handleCategorySelect = (cat: string) => {
    const updated = new URLSearchParams(searchParams);
    if (cat === 'All') {
      updated.delete('category');
    } else {
      updated.set('category', cat);
    }
    updated.delete('tag'); // reset tag
    setSearchParams(updated);
  };

  // Tag filter reset
  const handleClearTagFilter = () => {
    const updated = new URLSearchParams(searchParams);
    updated.delete('tag');
    setSearchParams(updated);
  };

  // Pagination bounds math
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  return (
    <div className="space-y-12 pb-16">
      
      {/* 1. Header Hero section */}
      <section className="relative overflow-hidden bg-white/40 dark:bg-editorial-dark-charcoal/40 border-b border-black/10 dark:border-white/10 py-16 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-100/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 bg-black text-white dark:bg-white dark:text-black text-[9px] font-bold uppercase tracking-[0.25em] select-none">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open-Source Blog Platform Engine</span>
          </div>

          <h1 className="font-serif font-light text-5xl sm:text-6xl lg:text-7xl tracking-tight text-editorial-charcoal dark:text-editorial-cream max-w-4xl mx-auto leading-[1.1] pb-1">
            Architecting <span className="italic text-rose-600 dark:text-rose-450">the</span> Beautiful <br className="hidden sm:inline" />
            and <span className="italic opacity-60">Invisible</span> Perspectives.
          </h1>
          
          <p className="font-serif text-base sm:text-lg text-editorial-charcoal/75 dark:text-editorial-cream/75 max-w-2xl mx-auto leading-relaxed">
            Exploring the intersection of minimalism, structured markdown, and deep cognitive insights on BlogSphere.
          </p>

          {/* Core Search forms input */}
          <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto relative mt-4">
            <div className="relative">
              <Search className="absolute left-4 top-3 h-5 w-5 text-[#1A1A1A]/40 dark:text-white/40 pointer-events-none" />
              <input
                type="text"
                placeholder="Search perspectives, tags, essays..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-24 py-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-full font-serif text-sm text-editorial-charcoal dark:text-editorial-cream placeholder-[#1A1A1A]/40 dark:placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-black/20 dark:focus:ring-white/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 py-1.5 px-5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold uppercase tracking-wider hover:bg-black/90 dark:hover:bg-white/95 transition-all shadow-sm active:scale-95"
              >
                Query
              </button>
            </div>
            {searchQuery && (
              <p className="text-[10px] text-gray-400 mt-2 text-left px-1">Press enter to execute search queries against active post ledgers.</p>
            )}
          </form>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* 2. Trending Section (if any trending exists and no custom filters are applied) */}
        {!searchQuery && searchCategory === 'All' && !searchTag && trendingPosts.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center space-x-2 border-b border-black/10 dark:border-white/10 pb-3">
              <TrendingUp className="h-4 w-4 text-rose-600 animate-pulse" />
              <h2 className="font-sans font-bold text-xs uppercase tracking-[0.2em] text-editorial-charcoal dark:text-editorial-cream">
                The Pulse / Trending now
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {trendingPosts.map((post, idx) => (
                <div 
                  key={post.id} 
                  className="relative p-6 bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 rounded-none flex gap-4 items-start shadow-sm"
                >
                  <span className="text-5xl font-light text-black/15 dark:text-white/15 italic font-serif leading-none select-none">
                    0{idx + 1}
                  </span>
                  <div className="space-y-2 flex-grow">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-rose-600 dark:text-rose-455 block font-bold">
                      {post.category}
                    </span>
                    <Link to={`/posts/${post.id}`}>
                      <h4 className="font-serif font-bold text-base text-editorial-charcoal dark:text-editorial-cream leading-snug hover:underline line-clamp-2">
                        {post.title}
                      </h4>
                    </Link>
                    <p className="text-xs text-editorial-charcoal/60 dark:text-editorial-cream/60 line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-405 dark:text-gray-500 pt-2 border-t border-black/5 dark:border-white/5 uppercase tracking-wider font-semibold">
                      <span className="truncate max-w-[100px]">{post.authorName}</span>
                      <span>{post.views} views</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Core Content Sliding category filter index & Sort dropdown */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-3">
            {/* Category horizontal bar */}
            <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none pb-2 sm:pb-0">
              <Compass className="h-4 w-4 text-editorial-charcoal/40 dark:text-editorial-cream/40 flex-shrink-0 mr-1.5" />
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest select-none cursor-pointer border transition-all ${
                    searchCategory === cat
                      ? 'bg-black border-black text-white dark:bg-white dark:border-white dark:text-black rounded-none'
                      : 'bg-transparent border-black/10 text-[#1A1A1A]/60 dark:border-white/10 dark:text-white/60 dark:hover:text-white hover:border-black/35 rounded-none'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort controller and helper stats */}
            <div className="flex items-center justify-between sm:justify-end space-x-3 flex-shrink-0">
              {searchTag && (
                <span className="inline-flex items-center space-x-1 bg-black/5 dark:bg-white/5 text-editorial-charcoal dark:text-editorial-cream px-2 py-1 rounded-sm text-xs font-mono">
                  <span>Tag: #{searchTag}</span>
                  <button onClick={handleClearTagFilter} className="hover:text-red-500">×</button>
                </span>
              )}

              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/40 dark:text-white/40">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 text-editorial-charcoal dark:text-editorial-cream focus:outline-none"
                >
                  <option value="recent">Latest Created</option>
                  <option value="views">Most Popular (Views)</option>
                  <option value="popular">Aesthetic (Likes + Views)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grid posts loop */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-indigo-600 dark:text-cyan-400 space-y-3">
              <RefreshCw className="h-10 w-10 animate-spin" />
              <span className="text-sm font-semibold tracking-wider font-mono">Synchronizing File-Ledgers...</span>
            </div>
          ) : currentPosts.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
              <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <h3 className="font-sans font-bold text-base text-gray-900 dark:text-white">No articles matched your filter</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1">
                We couldn't locate any published blog posts containing those keywords or tags. Create your own in the dashboard!
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {currentPosts.map(post => {
                  const isBookmarked = bookmarks.includes(post.id);
                  return (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUserId={currentUser?.id || undefined}
                      onLikeToggle={(id) => { handleLikeToggle(id); }}
                      onBookmarkToggle={(id) => { handleBookmarkToggle(id); }}
                      isBookmarked={isBookmarked}
                    />
                  );
                })}
              </div>

              {/* 4. Horizontal paginator controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-405">
                    Displaying <span className="font-bold text-editorial-charcoal dark:text-editorial-cream">{indexOfFirstPost + 1}</span> to <span className="font-bold text-editorial-charcoal dark:text-editorial-cream">{Math.min(indexOfLastPost, posts.length)}</span> of <span className="font-bold text-editorial-charcoal dark:text-editorial-cream">{posts.length}</span> entries.
                  </p>
                  
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-none border border-black/10 dark:border-white/10 text-editorial-charcoal dark:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-none text-xs font-bold border transition-all ${
                          currentPage === pageNum
                            ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                            : 'bg-transparent text-editorial-charcoal border-black/10 dark:text-editorial-cream dark:border-white/10 hover:border-black/30'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-none border border-black/10 dark:border-white/10 text-editorial-charcoal dark:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 transition-all cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
