import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Heart, CornerDownRight, Trash2, Edit3, X, Check, Clock, User } from 'lucide-react';
import { Comment } from '../types';

interface CommentSectionProps {
  comments: Comment[];
  currentUserId?: string;
  onAddComment: (content: string, parentCommentId: string | null) => Promise<void>;
  onEditComment: (commentId: string, content: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onLikeComment: (commentId: string) => Promise<void>;
  adminRole?: boolean;
}

export default function CommentSection({
  comments,
  currentUserId,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onLikeComment,
  adminRole = false
}: CommentSectionProps) {
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Replier and Editor trackers
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [editTargetId, setEditTargetId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Handle addition of top-level comments
  const handleAddTopCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddComment(newCommentText, null);
      setNewCommentText('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit nested replies
  const handleReplySubmit = async (parentId: string) => {
    if (!replyText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddComment(replyText, parentId);
      setReplyText('');
      setReplyTargetId(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit updates
  const handleEditSubmit = async (commentId: string) => {
    if (!editText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onEditComment(commentId, editText);
      setEditTargetId(null);
      setEditText('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper date text formatter
  const formatTimeGap = (isoString: string) => {
    const gapMs = Date.now() - new Date(isoString).getTime();
    const gapMins = Math.floor(gapMs / (1000 * 60));
    
    if (gapMins < 1) return 'Just now';
    if (gapMins < 60) return `${gapMins} mins ago`;
    
    const gapHours = Math.floor(gapMins / 60);
    if (gapHours < 24) return `${gapHours} hours ago`;
    
    const gapDays = Math.floor(gapHours / 24);
    if (gapDays < 7) return `${gapDays} days ago`;

    return new Date(isoString).toLocaleDateString();
  };

  // Create deep hierarchy tree
  // Group replies belonging to their respective root boundaries
  const rootComments = comments.filter(c => !c.parentCommentId);
  const commentRepliesMap: Record<string, Comment[]> = {};

  comments.forEach(c => {
    if (c.parentCommentId) {
      if (!commentRepliesMap[c.parentCommentId]) {
        commentRepliesMap[c.parentCommentId] = [];
      }
      commentRepliesMap[c.parentCommentId].push(c);
    }
  });

  return (
    <section className="space-y-6">
      <div className="flex items-center space-x-2 border-b border-black/10 dark:border-white/10 pb-3">
        <MessageSquare className="h-5 w-5 text-rose-600" />
        <h3 className="font-serif font-bold text-base text-editorial-charcoal dark:text-editorial-cream">
          Comments Discussion ({comments.length})
        </h3>
      </div>

      {/* Input box to add fresh comments (requires login) */}
      {currentUserId ? (
        <form onSubmit={handleAddTopCommentSubmit} className="space-y-3">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="Add to the conversation... Share your thoughts, code experiences, or design notes!"
            rows={3}
            className="w-full rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] p-4 text-sm text-editorial-charcoal dark:text-editorial-cream placeholder-[#1A1A1A]/40 dark:placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-black/20 dark:focus:ring-white/20"
          />
          <div className="flex justify-end">
            <button
               type="submit"
               disabled={isSubmitting || !newCommentText.trim()}
               className="inline-flex items-center space-x-1.5 px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-none bg-black dark:bg-white text-white dark:text-black hover:bg-black/90 dark:hover:bg-white/90 cursor-pointer transition shadow-sm active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <span>Add Comment</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-none border border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] p-5 text-center text-xs font-bold uppercase tracking-widest text-[#1A1A1A]/50 dark:text-white/50">
          Please <Link to="/auth" className="font-bold text-rose-600 underline">sign in</Link> to join the discussion and share your thoughts.
        </div>
      )}

      {/* List comments threads */}
      <div className="space-y-6 pt-2">
        {rootComments.length === 0 ? (
          <div className="text-center py-6 text-xs uppercase tracking-widest text-gray-400 dark:text-gray-500 font-bold">
            No comments yet. Be the first to start the conversation!
          </div>
        ) : (
          rootComments.map(comment => {
            const replies = commentRepliesMap[comment.id] || [];
            const likedByMe = currentUserId ? comment.likes.includes(currentUserId) : false;

            return (
              <div key={comment.id} className="space-y-4">
                
                {/* Root Comment Row */}
                <div className="group relative rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] p-4 space-y-2 hover:border-black/30 dark:hover:border-white/30 transition-colors">
                  <div className="flex items-center justify-between">
                    {/* Author Badge */}
                    <div className="flex items-center space-x-2">
                      <img
                        src={comment.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80"}
                        alt={comment.userName}
                        className="h-6 w-6 rounded-full object-cover border border-black/5 dark:border-white/5"
                      />
                      <span className="text-xs font-bold text-editorial-charcoal dark:text-editorial-cream">{comment.userName}</span>
                      <span className="inline-flex items-center text-[10px] uppercase tracking-wider text-gray-405 dark:text-gray-500 font-semibold">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatTimeGap(comment.createdAt)}
                      </span>
                    </div>

                    {/* Operational controls (edit / deletes) */}
                    <div className="flex items-center space-x-1">
                      {/* Edit */}
                      {currentUserId === comment.userId && (
                        <button
                          onClick={() => {
                            setEditTargetId(comment.id);
                            setEditText(comment.content);
                          }}
                          className="p-1 text-[#1A1A1A]/40 dark:text-white/40 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          title="Edit your comment"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Deletion (Only creator, or Admin role) */}
                      {(currentUserId === comment.userId || adminRole) && (
                        <button
                          onClick={() => onDeleteComment(comment.id)}
                          className="p-1 text-[#1A1A1A]/40 dark:text-white/40 hover:text-red-500 rounded transition-colors cursor-pointer"
                          title="Remove comment"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Comment Body */}
                  {editTargetId === comment.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={2}
                        className="w-full rounded-none border border-black/10 dark:border-white/10 p-2 text-xs bg-black/5 dark:bg-white/5 text-editorial-charcoal dark:text-editorial-cream focus:outline-none"
                      />
                      <div className="flex items-center space-x-1.5 justify-end">
                        <button
                          onClick={() => setEditTargetId(null)}
                          className="inline-flex items-center space-x-0.5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider border border-black/10 rounded-none text-editorial-charcoal hover:bg-black/5"
                        >
                          <X className="h-3 w-3" />
                          <span>Cancel</span>
                        </button>
                        <button
                          onClick={() => handleEditSubmit(comment.id)}
                          className="inline-flex items-center space-x-0.5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black rounded-none"
                        >
                          <Check className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm font-serif text-editorial-charcoal/80 dark:text-editorial-cream/80 leading-relaxed pl-1">
                      {comment.content}
                    </p>
                  )}

                  {/* Reaction line controls */}
                  <div className="flex items-center space-x-3 pt-1 text-[11px] uppercase tracking-wider font-semibold">
                    {/* Upvote Button */}
                    <button
                      onClick={() => onLikeComment(comment.id)}
                      disabled={!currentUserId}
                      className={`inline-flex items-center space-x-1 transition-colors cursor-pointer ${
                        likedByMe 
                          ? 'text-rose-600 font-bold' 
                          : 'text-gray-400 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`h-3 w-3 ${likedByMe ? 'fill-rose-600 text-rose-600' : ''}`} />
                      <span>{comment.likes.length}</span>
                    </button>

                    {/* Reply triggers */}
                    {currentUserId && (
                      <button
                        onClick={() => {
                          setReplyTargetId(replyTargetId === comment.id ? null : comment.id);
                          setReplyText('');
                        }}
                        className="inline-flex items-center space-x-1 text-gray-400 hover:text-rose-600 cursor-pointer"
                      >
                        <CornerDownRight className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline visual Replies composition entry */}
                {replyTargetId === comment.id && (
                  <div className="ml-10 flex flex-col space-y-2 border-l border-rose-600/20 pl-4">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your brief nested reply..."
                      rows={2}
                      className="w-full rounded-none border border-black/10 dark:border-white/10 bg-white dark:bg-[#161615] p-3 text-xs text-editorial-charcoal dark:text-editorial-cream placeholder-gray-400 focus:outline-none"
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setReplyTargetId(null)}
                        className="py-1 px-3 border border-black/10 rounded-none text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:bg-black/5"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReplySubmit(comment.id)}
                        disabled={!replyText.trim()}
                        className="py-1 px-3 bg-black dark:bg-white text-white dark:text-black rounded-none text-[10px] font-bold uppercase tracking-wider disabled:opacity-40"
                      >
                        Submit Reply
                      </button>
                    </div>
                  </div>
                )}

                {/* Indented nested replies */}
                {replies.length > 0 && (
                  <div className="ml-10 space-y-4 border-l border-black/10 dark:border-white/10 pl-4 sm:pl-6">
                    {replies.map(reply => {
                      const replyLikedByMe = currentUserId ? reply.likes.includes(currentUserId) : false;

                      return (
                        <div 
                          key={reply.id} 
                          className="relative rounded-none border border-black/5 dark:border-white/5 bg-black/[0.01] dark:bg-white/[0.01] p-3.5 space-y-2 hover:border-black/15 dark:hover:border-white/15 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <img
                                src={reply.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80"}
                                alt={reply.userName}
                                className="h-5 w-5 rounded-full object-cover border border-black/5 dark:border-white/5"
                              />
                              <span className="text-xs font-bold text-editorial-charcoal dark:text-editorial-cream">{reply.userName}</span>
                              <span className="inline-flex items-center text-[10px] uppercase tracking-wider text-gray-405 font-semibold">
                                <Clock className="h-2.5 w-2.5 mr-0.5" />
                                {formatTimeGap(reply.createdAt)}
                              </span>
                            </div>

                            <div className="flex items-center space-x-1">
                              {currentUserId === reply.userId && (
                                <button
                                  onClick={() => {
                                    setEditTargetId(reply.id);
                                    setEditText(reply.content);
                                  }}
                                  className="p-1 text-[#1A1A1A]/40 dark:text-white/40 hover:text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Edit reply"
                                >
                                  <Edit3 className="h-3 w-3" />
                                </button>
                              )}

                              {(currentUserId === reply.userId || adminRole) && (
                                <button
                                  onClick={() => onDeleteComment(reply.id)}
                                  className="p-1 text-[#1A1A1A]/40 dark:text-white/40 hover:text-red-500 rounded transition-colors cursor-pointer"
                                  title="Remove comment"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          {editTargetId === reply.id ? (
                            <div className="space-y-2 pt-1">
                              <textarea
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                rows={2}
                                className="w-full rounded-none border border-black/10 dark:border-white/10 p-2 text-xs bg-black/5 dark:bg-white/5 text-editorial-charcoal dark:text-editorial-cream focus:outline-none"
                              />
                              <div className="flex items-center space-x-1.5 justify-end">
                                <button
                                  onClick={() => setEditTargetId(null)}
                                  className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider border border-black/10 rounded-none text-editorial-charcoal hover:bg-black/5"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleEditSubmit(reply.id)}
                                  className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black rounded-none"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs font-serif text-editorial-charcoal/80 dark:text-editorial-cream/80 leading-relaxed pl-1">
                              {reply.content}
                            </p>
                          )}

                          <div className="flex items-center space-x-1.5 pt-0.5 text-[11px] uppercase tracking-wider font-semibold">
                            <button
                              onClick={() => onLikeComment(reply.id)}
                              disabled={!currentUserId}
                              className={`inline-flex items-center space-x-1 transition-colors cursor-pointer ${
                                replyLikedByMe 
                                  ? 'text-rose-600 font-bold' 
                                  : 'text-gray-400 hover:text-rose-600'
                              }`}
                            >
                              <Heart className={`h-3 w-3 ${replyLikedByMe ? 'fill-rose-600 text-rose-600' : ''}`} />
                              <span>{reply.likes.length}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
