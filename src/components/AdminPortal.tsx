import React, { useState, useEffect } from 'react';
import { db, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, deleteDoc, doc, handleFirestoreError, OperationType } from '../lib/firebase';
import { Post } from '../types';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Trash2, Plus, Image as ImageIcon, Send, Loader2, ShieldCheck, AlertCircle, Sparkles, Wand2, Check } from 'lucide-react';
import { useDropzone, DropzoneOptions } from 'react-dropzone';
import { toast } from 'react-hot-toast';
import Logo from './Logo';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateLogo } from '../services/logoService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AdminPortal: React.FC = () => {
  const { isAdmin, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const [generatedLogo, setGeneratedLogo] = useState<string | null>(null);
  
  // Form state
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  const handleGenerateLogo = async () => {
    setIsGeneratingLogo(true);
    try {
      const logo = await generateLogo();
      if (logo) {
        setGeneratedLogo(logo);
        toast.success('Logo generated successfully!');
      } else {
        toast.error('Failed to generate logo.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error generating logo.');
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleApplyLogo = async () => {
    if (!generatedLogo) return;
    try {
      // Compress logo before saving to Firestore to stay under 1MB limit
      const compressedLogo = await compressImage(generatedLogo);
      
      // Save logo to app_config in Firestore
      await addDoc(collection(db, 'app_config'), {
        type: 'logo',
        url: compressedLogo,
        updatedAt: serverTimestamp(),
        updatedBy: profile?.uid
      });
      toast.success('Logo applied! It will now appear across the app.');
      setGeneratedLogo(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'app_config');
      toast.error('Failed to apply logo.');
    }
  };

  useEffect(() => {
    if (!isAdmin) return;

    const postsQuery = query(collection(db, 'posts'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(fetchedPosts);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'posts'));

    return () => unsubscribe();
  }, [isAdmin]);

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Compress as JPEG with 0.7 quality
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      };
    });
  };

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setPreview(base64);
        
        // Compress image before setting it as the URL to stay under 1MB Firestore limit
        const compressed = await compressImage(base64);
        setImageUrl(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    multiple: false 
  } as any);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !imageUrl || !caption.trim()) {
      toast.error('Please provide both an image and a caption.');
      return;
    }

    setIsSubmitting(true);
    try {
      const postData = {
        imageUrl,
        caption,
        timestamp: serverTimestamp(),
        authorId: profile.uid,
        likesCount: 0,
        commentsCount: 0
      };

      await addDoc(collection(db, 'posts'), postData);
      toast.success('Post published successfully!');
      setImageUrl('');
      setCaption('');
      setPreview(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'posts');
      toast.error('Failed to publish post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await deleteDoc(doc(db, 'posts', postId));
      toast.success('Post deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `posts/${postId}`);
      toast.error('Failed to delete post.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 bg-white rounded-3xl border border-amber-50 shadow-sm">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-500 max-w-md">Only administrators can access the portal. Please contact the system owner if you believe this is an error.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20 max-w-2xl mx-auto">
      {/* Header Section */}
      <div className="text-center py-12 px-4 bg-white rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.02)] border border-amber-50 mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200" />
        <Logo size="lg" className="mx-auto mb-6" />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 text-amber-700 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border border-amber-100"
        >
          <ShieldCheck className="w-3 h-3" />
          Admin Dashboard
        </motion.div>
        <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-3">
          Create <span className="text-amber-600">New Post</span>
        </h2>
        <p className="text-gray-500 max-w-md mx-auto leading-relaxed italic">
          "Let everything be done decently and in order."
        </p>
      </div>

      {/* Create Post Form */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-amber-50"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Plus className="w-5 h-5 text-amber-500" />
          Add Image & Caption
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 relative overflow-hidden group aspect-square flex flex-col items-center justify-center",
              isDragActive ? "border-amber-500 bg-amber-50" : "border-gray-200 hover:border-amber-300 hover:bg-gray-50",
              preview && "border-none p-0"
            )}
          >
            <input {...getInputProps()} />
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white font-bold flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Change Image
                  </p>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 transition-transform group-hover:scale-110">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-gray-900 font-bold">Upload Image</p>
                  <p className="text-xs text-gray-400 mt-1">Drag & drop or click to select</p>
                  <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest mt-2">Recommended: 1:1 Square</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest ml-2">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a spiritual caption..."
              className="w-full h-32 bg-gray-50 border-none rounded-2xl p-4 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-amber-200 transition-all resize-none shadow-inner"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !imageUrl || !caption.trim()}
            className="w-full bg-amber-600 text-white font-black py-4 rounded-2xl hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            Publish Post
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminPortal;
