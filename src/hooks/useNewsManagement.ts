import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { uploadAsset } from '../services/storageService';
import { OperationType } from '../types';

/**
 * Robust helper to convert a data URL to a File
 */
function dataURLToFile(dataURL: string, filename: string): File {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function useNewsManagement() {
  const [loading, setLoading] = useState(false);
  const [newsSuccess, setNewsSuccess] = useState(false);
  const [newsDraft, setNewsDraft] = useState({
    title: '',
    content: '',
    showOnHome: true,
    sendPush: false,
    pinned: false,
    mediaType: 'image' as 'image' | 'video' | 'external_video',
    videoUrl: '',
    image: '',
    video: '',
    socialLink: ''
  });

  const handlePublishNews = async () => {
    if (!newsDraft.title || !newsDraft.content) return;
    setNewsSuccess(false);
    setLoading(true);
    try {
      const dataToSave = { ...newsDraft };

      // 1. Process local media
      if (dataToSave.image) {
        if (dataToSave.image.startsWith('data:')) {
          const file = dataURLToFile(dataToSave.image, 'news_image');
          const result = await uploadAsset(file, 'news');
          dataToSave.image = result.url;
        } else if (dataToSave.image.startsWith('blob:')) {
          try {
            const response = await fetch(dataToSave.image);
            const blob = await response.blob();
            const result = await uploadAsset(blob, 'news');
            dataToSave.image = result.url;
            URL.revokeObjectURL(newsDraft.image); // Cleanup
          } catch (e) {
            console.error('Failed to process image blob:', e);
            dataToSave.image = '';
          }
        }
      }

      if (dataToSave.video) {
        if (dataToSave.video.startsWith('data:')) {
          const file = dataURLToFile(dataToSave.video, 'news_video');
          const result = await uploadAsset(file, 'news');
          dataToSave.video = result.url;
        } else if (dataToSave.video.startsWith('blob:')) {
          try {
            const response = await fetch(dataToSave.video);
            const blob = await response.blob();
            const result = await uploadAsset(blob, 'news');
            dataToSave.video = result.url;
            URL.revokeObjectURL(newsDraft.video); // Cleanup
          } catch (e) {
            console.error('Failed to process video blob:', e);
            dataToSave.video = '';
          }
        }
      }

      // 2. Save to Firestore
      await addDoc(collection(db, 'news'), {
        ...dataToSave,
        createdAt: serverTimestamp(),
        authorId: auth.currentUser?.uid,
        authorName: 'Direction'
      });

      setNewsDraft({
        title: '',
        content: '',
        showOnHome: true,
        sendPush: false,
        pinned: false,
        mediaType: 'image',
        videoUrl: '',
        image: '',
        video: '',
        socialLink: ''
      });
      setNewsSuccess(true);
      setTimeout(() => setNewsSuccess(false), 5000);
    } catch (e) {
      console.error('Error publishing news:', e);
      handleFirestoreError(e, OperationType.CREATE, 'news');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    newsSuccess,
    newsDraft,
    setNewsDraft,
    handlePublishNews
  };
}
