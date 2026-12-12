import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AUTHORIZED_OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { portfolioItems, type PortfolioItem } from '../data/portfolio';
import { notifyNewSampleVideosIfEnabled } from './usePWANotifications';

const COLLECTION_PATH = 'sample_videos';
const DURATION_PATTERN = /^[0-9]{1,2}:[0-5][0-9]$/;
const URL_PATTERN = /^(https:\/\/|http:\/\/|\/assets\/).+/;
const THUMBNAIL_PATTERN = /^(https:\/\/|http:\/\/|\/assets\/|data:image\/(jpeg|jpg|png|webp);base64,).+/;
const MAX_THUMBNAIL_LENGTH = 220000;

export interface NewSampleVideoInput {
  title: string;
  category: string;
  aspectLabel: PortfolioItem['aspectLabel'];
  duration: string;
  tools: string;
  summary: string;
  editingHighlights: string[];
  videoUrl: string;
  thumbnailUrl?: string;
  externalUrl?: string;
  linkLabel?: string;
  previewTime: number;
}

export interface RemoteSampleVideo extends PortfolioItem {
  isRemote: true;
  authorUid: string;
}

function slugifyVideoId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Date.now().toString(36);
  const raw = `${base || 'sample-edit'}-${suffix}`;
  return raw.slice(0, 128);
}

export function isAuthorizedUser(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    user.email?.toLowerCase() === AUTHORIZED_OWNER_EMAIL.toLowerCase()
  );
}

export function useSampleVideos() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [remoteItems, setRemoteItems] = useState<RemoteSampleVideo[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const videosQuery = query(
      collection(db, COLLECTION_PATH),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      videosQuery,
      (snapshot) => {
        const docs: RemoteSampleVideo[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: String(data.title || ''),
            category: String(data.category || 'Reels & Shorts'),
            aspectLabel: (data.aspectLabel as PortfolioItem['aspectLabel']) || '9:16 Vertical',
            duration: String(data.duration || '00:30'),
            tools: String(data.tools || 'CapCut'),
            summary: String(data.summary || ''),
            editingHighlights: Array.isArray(data.editingHighlights)
              ? data.editingHighlights.map((entry) => String(entry))
              : ['CapCut rhythmic edit'],
            videoUrl: String(data.videoUrl || ''),
            thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : undefined,
            externalUrl: data.externalUrl ? String(data.externalUrl) : undefined,
            linkLabel: data.linkLabel ? String(data.linkLabel) : undefined,
            previewTime: typeof data.previewTime === 'number' ? data.previewTime : 0,
            isRemote: true,
            authorUid: String(data.authorUid || ''),
          };
        });

        setRemoteItems(docs);
        setLoadingRemote(false);

        if (docs.length > 0) {
          notifyNewSampleVideosIfEnabled(docs.map((d) => ({ id: d.id, title: d.title })));
        }
      },
      (error) => {
        setLoadingRemote(false);
        handleFirestoreError(error, OperationType.LIST, COLLECTION_PATH);
      }
    );

    return unsubscribe;
  }, []);

  const allItems = useMemo<PortfolioItem[]>(() => {
    const mergedMap = new Map<string, PortfolioItem>();
    for (const item of remoteItems) {
      mergedMap.set(item.id, item);
    }
    for (const item of portfolioItems) {
      if (!mergedMap.has(item.id)) {
        mergedMap.set(item.id, item);
      }
    }
    return Array.from(mergedMap.values());
  }, [remoteItems]);

  const categories = useMemo<string[]>(() => {
    return ['All', ...Array.from(new Set(allItems.map((item) => item.category)))];
  }, [allItems]);

  const signInOwner = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  };

  const signOutOwner = async () => {
    await signOut(auth);
  };

  const validateSampleInput = (input: NewSampleVideoInput) => {
    const title = input.title.trim().slice(0, 100);
    const category = input.category.trim().slice(0, 50);
    const duration = input.duration.trim().slice(0, 12);
    const tools = input.tools.trim().slice(0, 120);
    const summary = input.summary.trim().slice(0, 500);
    const videoUrl = input.videoUrl.trim().slice(0, 500);
    const thumbnailUrl = input.thumbnailUrl?.trim() || '';
    const externalUrl = input.externalUrl?.trim().slice(0, 500) || '';
    const linkLabel = input.linkLabel?.trim().slice(0, 40) || '';
    const highlights = input.editingHighlights
      .map((line) => line.trim().slice(0, 160))
      .filter((line) => line.length > 0)
      .slice(0, 8);

    if (title.length < 2) throw new Error('Title must be at least 2 characters.');
    if (category.length < 2) throw new Error('Category must be at least 2 characters.');
    if (!DURATION_PATTERN.test(duration)) {
      throw new Error('Duration must use MM:SS format (for example 00:30).');
    }
    if (tools.length < 2) throw new Error('Tools field must be at least 2 characters.');
    if (summary.length < 5) throw new Error('Summary must be at least 5 characters.');
    if (!URL_PATTERN.test(videoUrl)) {
      throw new Error('Video URL must start with https://, http://, or /assets/.');
    }
    if (thumbnailUrl) {
      if (thumbnailUrl.length < 5 || thumbnailUrl.length > MAX_THUMBNAIL_LENGTH) {
        throw new Error('Thumbnail image is too large or invalid. Please choose a smaller image.');
      }
      if (!THUMBNAIL_PATTERN.test(thumbnailUrl)) {
        throw new Error('Thumbnail must be an uploaded image or a valid https:// image link.');
      }
    }
    if (externalUrl && !URL_PATTERN.test(externalUrl)) {
      throw new Error('External Watch Link must start with https://, http://, or /assets/.');
    }
    if (highlights.length === 0) {
      throw new Error('Add at least one editing highlight.');
    }

    const previewTime = Number.isFinite(input.previewTime)
      ? Math.max(0, Math.min(3600, Number(input.previewTime)))
      : 0;

    return {
      title,
      category,
      aspectLabel: input.aspectLabel,
      duration,
      tools,
      summary,
      editingHighlights: highlights,
      videoUrl,
      thumbnailUrl,
      externalUrl,
      linkLabel,
      previewTime,
    };
  };

  const addSampleVideo = async (input: NewSampleVideoInput): Promise<string> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !isAuthorizedUser(currentUser)) {
      throw new Error('This account is not authorized to add sample videos.');
    }

    const validated = validateSampleInput(input);
    const videoId = slugifyVideoId(validated.title);
    const docPath = `${COLLECTION_PATH}/${videoId}`;

    const payload: Record<string, unknown> = {
      title: validated.title,
      category: validated.category,
      aspectLabel: validated.aspectLabel,
      duration: validated.duration,
      tools: validated.tools,
      summary: validated.summary,
      editingHighlights: validated.editingHighlights,
      videoUrl: validated.videoUrl,
      previewTime: validated.previewTime,
      authorUid: currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (validated.thumbnailUrl) {
      payload.thumbnailUrl = validated.thumbnailUrl;
    }
    if (validated.externalUrl) {
      payload.externalUrl = validated.externalUrl;
    }
    if (validated.linkLabel.length >= 2) {
      payload.linkLabel = validated.linkLabel;
    }

    try {
      await setDoc(doc(db, COLLECTION_PATH, videoId), payload);
      return videoId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  };

  const updateSampleVideo = async (
    videoId: string,
    input: NewSampleVideoInput
  ): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !isAuthorizedUser(currentUser)) {
      throw new Error('This account is not authorized to edit sample videos.');
    }

    const validated = validateSampleInput(input);
    const docPath = `${COLLECTION_PATH}/${videoId}`;

    const payload: Record<string, unknown> = {
      title: validated.title,
      category: validated.category,
      aspectLabel: validated.aspectLabel,
      duration: validated.duration,
      tools: validated.tools,
      summary: validated.summary,
      editingHighlights: validated.editingHighlights,
      videoUrl: validated.videoUrl,
      previewTime: validated.previewTime,
      thumbnailUrl: validated.thumbnailUrl ? validated.thumbnailUrl : deleteField(),
      externalUrl: validated.externalUrl ? validated.externalUrl : deleteField(),
      linkLabel: validated.linkLabel.length >= 2 ? validated.linkLabel : deleteField(),
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(doc(db, COLLECTION_PATH, videoId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const deleteSampleVideo = async (videoId: string): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !isAuthorizedUser(currentUser)) {
      throw new Error('This account is not authorized to remove sample videos.');
    }
    const docPath = `${COLLECTION_PATH}/${videoId}`;
    try {
      await deleteDoc(doc(db, COLLECTION_PATH, videoId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  return {
    user,
    authReady,
    isAuthorized: isAuthorizedUser(user),
    remoteItems,
    allItems,
    categories,
    loadingRemote,
    signInOwner,
    signOutOwner,
    addSampleVideo,
    updateSampleVideo,
    deleteSampleVideo,
  };
}
