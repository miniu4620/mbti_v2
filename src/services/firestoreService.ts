import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  increment,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { GuestbookEntry, SavedRecipeCard } from '../types';

export interface CopyCandidate {
  id: string;
  teamId: number;
  name: string;
  story: string;
  votes: number;
  createdAt?: any;
}

// ----------------------------------------------------
// 1. Digital Guestbook Real-time Firestore API
// ----------------------------------------------------
export function subscribeGuestbook(callback: (entries: GuestbookEntry[]) => void) {
  const q = query(collection(db, 'guestbookEntries'), orderBy('createdAtTimestamp', 'desc'));
  
  return onSnapshot(
    q,
    (snapshot) => {
      const entries: GuestbookEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name || '익명',
          mbti: data.mbti || 'ENFP',
          message: data.message || '',
          createdAt: data.createdAt || '방금 전',
          perfumeTitle: data.perfumeTitle || '',
          teamId: data.teamId || 1,
        };
      });
      callback(entries);
    },
    (error) => {
      console.warn('Firestore guestbook snapshot error:', error);
    }
  );
}

export async function addGuestbookDoc(entry: Omit<GuestbookEntry, 'id'>) {
  try {
    const docRef = await addDoc(collection(db, 'guestbookEntries'), {
      ...entry,
      createdAtTimestamp: serverTimestamp(),
      createdAt: entry.createdAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    return docRef.id;
  } catch (err) {
    console.error('Error adding guestbook entry:', err);
    throw err;
  }
}

// ----------------------------------------------------
// 2. Saved Recipe Cards Real-time Firestore API
// ----------------------------------------------------
export function subscribeSavedRecipes(callback: (recipes: SavedRecipeCard[]) => void) {
  const q = query(collection(db, 'savedRecipes'), orderBy('createdAtTimestamp', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const recipes: SavedRecipeCard[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          createdAt: data.createdAt || '2026. 7. 28.',
          creatorName: data.creatorName || '조향사',
          userMBTI: data.userMBTI || 'ENFP',
          teamId: data.teamId || 1,
          chosenType: data.chosenType || 'A',
          recipe10Drops: data.recipe10Drops || {},
          recipe30mlDrops: data.recipe30mlDrops || {},
          recipeGrams: data.recipeGrams || {},
          perfumeTitle: data.perfumeTitle || '나만의 향수',
          threeLineStory: data.threeLineStory || [],
          keywords: data.keywords || [],
        };
      });
      callback(recipes);
    },
    (error) => {
      console.warn('Firestore savedRecipes snapshot error:', error);
    }
  );
}

export async function addSavedRecipeDoc(card: SavedRecipeCard) {
  try {
    const docRef = await addDoc(collection(db, 'savedRecipes'), {
      ...card,
      createdAtTimestamp: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    console.error('Error saving recipe card:', err);
    throw err;
  }
}

// ----------------------------------------------------
// 3. Team Chemistry Contest Real-time Firestore API
// ----------------------------------------------------
export function subscribeChemistryCandidates(
  teamId: number,
  callback: (candidates: CopyCandidate[]) => void
) {
  const q = query(collection(db, 'chemistryCandidates'), orderBy('createdAtTimestamp', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const candidates: CopyCandidate[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            teamId: Number(data.teamId || teamId),
            name: data.name || '',
            story: data.story || '',
            votes: Number(data.votes || 0),
            createdAt: data.createdAtTimestamp,
          };
        })
        .filter((c) => c.teamId === teamId);

      callback(candidates);
    },
    (error) => {
      console.warn('Firestore chemistryCandidates snapshot error:', error);
    }
  );
}

export async function addChemistryCandidateDoc(candidate: {
  teamId: number;
  name: string;
  story: string;
  votes?: number;
}) {
  try {
    const docRef = await addDoc(collection(db, 'chemistryCandidates'), {
      teamId: candidate.teamId,
      name: candidate.name,
      story: candidate.story,
      votes: candidate.votes ?? 1,
      createdAtTimestamp: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    console.error('Error adding chemistry candidate:', err);
    throw err;
  }
}

export async function voteChemistryCandidateDoc(docId: string) {
  try {
    const docRef = doc(db, 'chemistryCandidates', docId);
    await updateDoc(docRef, {
      votes: increment(1),
    });
  } catch (err) {
    console.error('Error voting chemistry candidate:', err);
  }
}

export async function deleteGuestbookDoc(docId: string) {
  try {
    await deleteDoc(doc(db, 'guestbookEntries', docId));
  } catch (err) {
    console.error('Error deleting guestbook entry:', err);
  }
}

export async function deleteSavedRecipeDoc(docId: string) {
  try {
    await deleteDoc(doc(db, 'savedRecipes', docId));
  } catch (err) {
    console.error('Error deleting saved recipe:', err);
  }
}

export async function deleteChemistryCandidateDoc(docId: string) {
  try {
    await deleteDoc(doc(db, 'chemistryCandidates', docId));
  } catch (err) {
    console.error('Error deleting chemistry candidate:', err);
  }
}

export async function resetChemistryCandidateVotesDoc(docId: string) {
  try {
    const docRef = doc(db, 'chemistryCandidates', docId);
    await updateDoc(docRef, { votes: 0 });
  } catch (err) {
    console.error('Error resetting candidate votes:', err);
  }
}

export async function resetAllChemistryVotesDoc(candidateIds: string[]) {
  try {
    for (const id of candidateIds) {
      if (id) {
        const docRef = doc(db, 'chemistryCandidates', id);
        await updateDoc(docRef, { votes: 0 });
      }
    }
  } catch (err) {
    console.error('Error resetting all chemistry votes:', err);
  }
}
