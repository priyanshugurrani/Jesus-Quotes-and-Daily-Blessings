import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Bookmark, MoreVertical, Send, CornerDownRight, Trash2, Sparkles, Download, ThumbsUp } from 'lucide-react';
import { Post, Comment, UserProfile } from '../types';
import CommentItem from './CommentItem';
import Logo from './Logo';
import { db, auth, collection, doc, setDoc, deleteDoc, query, orderBy, onSnapshot, serverTimestamp, addDoc, updateDoc, increment, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import TimeAgo from 'react-timeago';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Check if liked
    const likeDocRef = doc(db, 'posts', post.id, 'likes', auth.currentUser.uid);
    const unsubscribeLike = onSnapshot(likeDocRef, (snapshot) => {
      setIsLiked(snapshot.exists());
    }, (error) => handleFirestoreError(error, OperationType.GET, `posts/${post.id}/likes/${auth.currentUser?.uid}`));

    // Fetch comments
    const commentsQuery = query(
      collection(db, 'posts', post.id, 'comments'),
      orderBy('timestamp', 'asc')
    );
    const unsubscribeComments = onSnapshot(commentsQuery, (snapshot) => {
      const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
      setComments(fetchedComments);
    }, (error) => handleFirestoreError(error, OperationType.LIST, `posts/${post.id}/comments`));

    return () => {
      unsubscribeLike();
      unsubscribeComments();
    };
  }, [post.id]);

  const handleLike = async () => {
    if (!auth.currentUser) return;
    const likeDocRef = doc(db, 'posts', post.id, 'likes', auth.currentUser.uid);
    const postRef = doc(db, 'posts', post.id);

    try {
      if (isLiked) {
        await deleteDoc(likeDocRef);
        await updateDoc(postRef, { likesCount: increment(-1) });
      } else {
        await setDoc(likeDocRef, {
          postId: post.id,
          userId: auth.currentUser.uid,
          timestamp: serverTimestamp()
        });
        await updateDoc(postRef, { likesCount: increment(1) });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `posts/${post.id}/likes`);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !profile || !commentText.trim()) return;

    try {
      const commentData: any = {
        postId: post.id,
        authorId: auth.currentUser.uid,
        authorName: profile.displayName,
        authorPhoto: profile.photoURL,
        text: commentText,
        timestamp: serverTimestamp(),
        isSubscribed: profile.isSubscribed || false,
      };

      await addDoc(collection(db, 'posts', post.id, 'comments'), commentData);
      await updateDoc(doc(db, 'posts', post.id), { commentsCount: increment(1) });
      
      setCommentText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `posts/${post.id}/comments`);
    }
  };

  const sharePost = async () => {
    const shareText = `${post.caption}\n\nJesus Quotes and Daily Blessings`;
    
    try {
      if (navigator.share) {
        const response = await fetch(post.imageUrl, { mode: 'cors' });
        const blob = await response.blob();
        const file = new File([blob], 'blessing.jpg', { type: 'image/jpeg' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            text: shareText,
          });
        } else {
          await navigator.share({
            text: shareText,
          });
        }
      } else {
        navigator.clipboard.writeText(shareText);
        alert('Caption copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback to text share if file share fails
      if (navigator.share) {
        navigator.share({ text: shareText }).catch(console.error);
      }
    }
  };

  const handleWhatsAppShare = () => {
    // Note: Direct WhatsApp image sharing via URL is not supported by WhatsApp's public API.
    // We use the system share which allows image + text sharing to WhatsApp on mobile.
    sharePost();
  };

  const handleDeletePost = async () => {
    if (!profile || profile.role !== 'admin') return;
    
    setIsSubmitting(true);
    try {
      await deleteDoc(doc(db, 'posts', post.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `posts/${post.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentLike = async (commentId: string) => {
    if (!auth.currentUser) return;
    
    const likeDocRef = doc(db, 'posts', post.id, 'comments', commentId, 'likes', auth.currentUser.uid);
    const commentRef = doc(db, 'posts', post.id, 'comments', commentId);

    try {
      const { getDoc } = await import('firebase/firestore');
      const likeSnap = await getDoc(likeDocRef);
      const isCommentLiked = likeSnap.exists();

      if (isCommentLiked) {
        await deleteDoc(likeDocRef);
        await updateDoc(commentRef, { likesCount: increment(-1) });
      } else {
        await setDoc(likeDocRef, {
          commentId,
          userId: auth.currentUser.uid,
          timestamp: serverTimestamp()
        });
        await updateDoc(commentRef, { likesCount: increment(1) });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `posts/${post.id}/comments/${commentId}/likes`);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(post.imageUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('Network response was not ok');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `blessing-${post.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: open in new tab with a direct link
      const link = document.createElement('a');
      link.href = post.imageUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  };

  const renderComments = () => {
    const now = Date.now();
    const FRESH_THRESHOLD = 2 * 60 * 1000; // 2 minutes

    const sortedComments = [...comments].sort((a, b) => {
      const timeA = a.timestamp?.toMillis() || 0;
      const timeB = b.timestamp?.toMillis() || 0;
      
      const isFreshA = now - timeA < FRESH_THRESHOLD;
      const isFreshB = now - timeB < FRESH_THRESHOLD;

      // Prioritize fresh comments (newly posted)
      if (isFreshA && !isFreshB) return -1;
      if (!isFreshA && isFreshB) return 1;
      if (isFreshA && isFreshB) return timeB - timeA;

      // Then sort by likes
      const scoreA = (a.likesCount || 0);
      const scoreB = (b.likesCount || 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      
      // Then by verified status
      if (a.isSubscribed && !b.isSubscribed) return -1;
      if (!a.isSubscribed && b.isSubscribed) return 1;

      // Finally by newest
      return timeB - timeA;
    });

    // Limit top-level comments to 5 in feed
    const displayComments = sortedComments.slice(0, 5);

    return displayComments.map(comment => (
        <CommentItem 
          key={comment.id}
          comment={comment}
          postId={post.id}
          onLike={handleCommentLike}
        />
      ));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-amber-50 overflow-hidden mb-8 group"
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <div>
            <h3 className="font-bold text-gray-900">Daily Blessing</h3>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">
              <TimeAgo date={post.timestamp?.toDate()} />
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {profile?.role === 'admin' && (
            <div className="flex items-center gap-1">
              {showDeleteConfirm ? (
                <div className="flex items-center gap-1 bg-red-50 rounded-full px-2 py-1">
                  <button 
                    onClick={handleDeletePost}
                    className="text-[10px] font-bold text-red-600 hover:underline"
                  >
                    Confirm
                  </button>
                  <button 
                    onClick={() => setShowDeleteConfirm(false)}
                    className="text-[10px] font-bold text-gray-400 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Image */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        <img 
          src={post.imageUrl} 
          alt="Spiritual Inspiration" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-6">
            <button 
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 transition-all active:scale-125",
                isLiked ? "text-red-500" : "text-gray-400 hover:text-red-500"
              )}
            >
              <Heart className={cn("w-7 h-7", isLiked && "fill-current")} />
              <span className="text-sm font-bold">{post.likesCount || 0}</span>
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 text-gray-400 hover:text-amber-600 transition-all"
            >
              <MessageCircle className="w-7 h-7" />
              <span className="text-sm font-bold">{post.commentsCount || 0}</span>
            </button>
            <button 
              onClick={sharePost}
              className="text-gray-400 hover:text-amber-600 transition-all"
              title="Share Link"
            >
              <Share2 className="w-7 h-7" />
            </button>
            <button 
              onClick={handleWhatsAppShare}
              className="text-gray-400 hover:text-[#25D366] transition-all"
              title="Share on WhatsApp"
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </button>
            <button 
              onClick={handleDownload}
              className="text-gray-400 hover:text-amber-600 transition-all"
              title="Save to Gallery"
            >
              <Download className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* Caption */}
        <div className="space-y-2">
          <p className="text-gray-800 leading-relaxed">
            {post.caption}
          </p>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-6 border-t border-amber-50 pt-6 overflow-hidden"
            >
              {/* Add Comment */}
              <form onSubmit={handleAddComment} className="mb-6 flex items-center gap-3">
                <img src={profile?.photoURL} alt={profile?.displayName} className="w-8 h-8 rounded-full border border-amber-100" />
                <div className="flex-1 relative">
                  <input 
                    type="text" 
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-200 transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={!commentText.trim()}
                  className="bg-amber-600 text-white p-2.5 rounded-full hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {comments.length > 0 ? (
                  <>
                    {renderComments().map((comment, index) => (
                      <React.Fragment key={comment.key}>
                        {comment}
                      </React.Fragment>
                    ))}
                    {comments.length > 5 && (
                      <button 
                        onClick={() => navigate(`/post/${post.id}`)}
                        className="w-full text-center py-4 text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors"
                      >
                        View all {post.commentsCount} comments
                      </button>
                    )}
                  </>
                ) : (
                  <p className="text-center text-gray-400 py-4 text-sm italic">Be the first to share a blessing...</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default PostCard;
