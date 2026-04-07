import React, { useState, useEffect } from 'react';
import { db, collection, query, orderBy, limit, onSnapshot, handleFirestoreError, OperationType } from '../lib/firebase';
import { Post } from '../types';
import PostCard from './PostCard';
import { useInView } from 'react-intersection-observer';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Loader2 } from 'lucide-react';

import Logo from './Logo';

const Feed: React.FC = () => {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { ref, inView } = useInView();

  const [lastDoc, setLastDoc] = useState<any>(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const [showRetry, setShowRetry] = useState(false);

  // Propagate error to ErrorBoundary
  if (error) throw error;

  useEffect(() => {
    setLoading(true);
    setShowRetry(false);
    
    const timer = setTimeout(() => {
      if (loading) setShowRetry(true);
    }, 8000);

    const postsQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(fetchedPosts);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setLoading(false);
      if (snapshot.docs.length < 5) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    }, (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'posts');
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
      }
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (inView && hasMore && !loading && !isFetchingMore && lastDoc) {
      loadMore();
    }
  }, [inView, hasMore, loading, isFetchingMore, lastDoc]);

  const loadMore = async () => {
    setIsFetchingMore(true);
    try {
      const { startAfter, getDocs } = await import('firebase/firestore');
      const nextQuery = query(
        collection(db, 'posts'),
        orderBy('timestamp', 'desc'),
        startAfter(lastDoc),
        limit(5)
      );

      const snapshot = await getDocs(nextQuery);
      if (snapshot.empty) {
        setHasMore(false);
      } else {
        const nextPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
        setPosts(prev => [...prev, ...nextPosts]);
        setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
        if (snapshot.docs.length < 5) {
          setHasMore(false);
        }
      }
    } catch (err) {
      console.error('Error loading more posts:', err);
    } finally {
      setIsFetchingMore(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header Section */}
      <div className="text-center py-12 px-4 bg-white rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.02)] border border-amber-50 mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200" />
        <Logo size="lg" className="mx-auto mb-6" />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 text-amber-700 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border border-amber-100"
        >
          <Sparkles className="w-3 h-3" />
          Daily Inspiration
        </motion.div>
        <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-3">
          Daily <span className="text-amber-600">Blessings</span>
        </h2>
        <p className="text-gray-500 max-w-md mx-auto leading-relaxed italic">
          "For where two or three are gathered in my name, there am I among them."
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          <p className="text-amber-800 font-medium animate-pulse">Gathering blessings...</p>
          {showRetry && (
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-bold hover:bg-amber-200 transition-colors"
            >
              Retry Loading
            </button>
          )}
        </div>
      ) : (
        <>
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <React.Fragment key={post.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (index % 5) * 0.1 }}
                >
                  <PostCard post={post} />
                </motion.div>
              </React.Fragment>
            ))
          ) : (
            <div className="text-center py-20 px-8 bg-white rounded-3xl border-2 border-dashed border-amber-100">
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-400">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-500 italic">The word is being prepared. Check back soon for daily inspiration.</p>
            </div>
          )}
        </>
      )}

      {hasMore && !loading && (
        <div ref={ref} className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      )}
    </div>
  );
};

export default Feed;
