import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import { isAuthorizedUser } from './useSampleVideos';
import { notifyNewReviewsIfEnabled } from './usePWANotifications';

const COLLECTION_PATH = 'reviews';
const CONTACTS_COLLECTION_PATH = 'review_contacts';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ClientReview {
  id: string;
  name: string;
  service: string;
  rating: number;
  comment: string;
  dateLabel: string;
  authorUid?: string;
}

export interface SubmittedReview extends ClientReview {
  email: string;
}

export interface NewReviewInput {
  name: string;
  email: string;
  service: string;
  rating: number;
  comment: string;
}

function createReviewId(): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `rev-${stamp}-${rand}`;
}

export function useReviews(isAuthorizedOwner = false) {
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [privateEmails, setPrivateEmails] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reviewsQuery = query(
      collection(db, COLLECTION_PATH),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const docs: ClientReview[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawRating = Number(data.rating);
          const safeRating =
            Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5
              ? Math.round(rawRating)
              : 5;

          return {
            id: docSnap.id,
            name: String(data.name || ''),
            service: String(data.service || ''),
            rating: safeRating,
            comment: String(data.comment || ''),
            dateLabel: String(data.dateLabel || ''),
            authorUid: data.authorUid ? String(data.authorUid) : undefined,
          };
        });

        setReviews(docs);
        setLoading(false);
        notifyNewReviewsIfEnabled(docs);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, COLLECTION_PATH);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isAuthorizedOwner) {
      setPrivateEmails({});
      return;
    }

    const contactsQuery = query(
      collection(db, CONTACTS_COLLECTION_PATH),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      contactsQuery,
      (snapshot) => {
        const map: Record<string, string> = {};
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.email) {
            map[docSnap.id] = String(data.email);
          }
        });
        setPrivateEmails(map);
      },
      () => {
        // Non-fatal if contact list cannot be read during auth transitions
        setPrivateEmails({});
      }
    );

    return unsubscribe;
  }, [isAuthorizedOwner]);

  const addReview = async (input: NewReviewInput): Promise<SubmittedReview> => {
    const name = input.name.trim().slice(0, 80);
    const email = input.email.trim().slice(0, 120);
    const service = input.service.trim().slice(0, 80);
    const comment = input.comment.trim().slice(0, 1000);
    const rating = Math.round(Number(input.rating));

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('Please select a star rating between 1 and 5.');
    }
    if (name.length < 2) {
      throw new Error('Please enter your name (at least 2 characters).');
    }
    if (email.length < 5 || !EMAIL_PATTERN.test(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (service.length < 2) {
      throw new Error('Please select a project type.');
    }
    if (comment.length < 8) {
      throw new Error('Please write your review (at least 8 characters).');
    }

    const dateLabel = new Date()
      .toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
      .slice(0, 30);

    const reviewId = createReviewId();
    const docPath = `${COLLECTION_PATH}/${reviewId}`;
    const currentUid = auth.currentUser?.uid;
    const timestamp = serverTimestamp();

    const publicPayload: Record<string, unknown> = {
      name,
      service,
      rating,
      comment,
      dateLabel,
      createdAt: timestamp,
    };

    const contactPayload: Record<string, unknown> = {
      reviewId,
      name,
      email,
      createdAt: timestamp,
    };

    if (currentUid) {
      publicPayload.authorUid = currentUid;
      contactPayload.authorUid = currentUid;
    }

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, COLLECTION_PATH, reviewId), publicPayload);
      batch.set(doc(db, CONTACTS_COLLECTION_PATH, reviewId), contactPayload);
      await batch.commit();

      return {
        id: reviewId,
        name,
        email,
        service,
        rating,
        comment,
        dateLabel,
        authorUid: currentUid || undefined,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  };

  const deleteReview = async (reviewId: string): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !isAuthorizedUser(currentUser)) {
      throw new Error('Only the authorized studio owner can delete reviews.');
    }
    const docPath = `${COLLECTION_PATH}/${reviewId}`;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, COLLECTION_PATH, reviewId));
      batch.delete(doc(db, CONTACTS_COLLECTION_PATH, reviewId));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  return {
    reviews,
    privateEmails,
    loading,
    addReview,
    deleteReview,
  };
}
