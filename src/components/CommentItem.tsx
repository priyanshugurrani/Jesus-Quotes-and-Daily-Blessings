import React, { useState, useEffect } from 'react';
import { ThumbsUp, MessageCircle } from 'lucide-react';
import { Comment } from '../types';
import { db, auth, doc, onSnapshot, handleFirestoreError, OperationType } from '../lib/firebase';
import TimeAgo from 'react-timeago';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CommentItemProps {
  comment: Comment;
  postId: string;
  onLike: (id: string) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, postId, onLike }) => {
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    const likeDocRef = doc(db, 'posts', postId, 'comments', comment.id, 'likes', auth.currentUser.uid);
    const unsubscribe = onSnapshot(likeDocRef, (snapshot) => {
      setIsLiked(snapshot.exists());
    }, (error) => handleFirestoreError(error, OperationType.GET, `posts/${postId}/comments/${comment.id}/likes/${auth.currentUser?.uid}`));
    return () => unsubscribe();
  }, [postId, comment.id]);

  return (
    <div className="mt-4">
      <div className="flex gap-3">
        <div className="relative flex-shrink-0">
          <img src={comment.authorPhoto} alt={comment.authorName} className="w-8 h-8 rounded-full border border-amber-100" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-gray-50 rounded-2xl px-4 py-2 shadow-sm relative group/comment">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-900 truncate">{comment.authorName}</p>
              <span className="text-[10px] text-gray-400 font-medium">
                <TimeAgo date={comment.timestamp?.toDate()} />
              </span>
            </div>
            <p className="text-sm text-gray-700 mt-1 leading-relaxed break-words">{comment.text}</p>
          </div>
          
          <div className="flex items-center gap-4 mt-1.5 ml-2 text-xs text-gray-500 font-semibold">
            <button 
              onClick={() => onLike(comment.id)}
              className={cn(
                "flex items-center gap-1 transition-colors",
                isLiked ? "text-amber-600" : "hover:text-amber-600"
              )}
            >
              <ThumbsUp className={cn("w-3.5 h-3.5", isLiked && "fill-current")} />
              <span>{comment.likesCount || 0}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentItem;
