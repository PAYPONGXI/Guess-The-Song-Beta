import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
    GoogleAuthProvider,
    getAuth,
    onAuthStateChanged,
    signInWithPopup,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    limit,
    orderBy,
    query,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyDm0y4OW4k5qEW0SqPeDyVVmCasPFPGPcc",
  authDomain: "guess-the-song-a4993.firebaseapp.com",
  projectId: "guess-the-song-a4993",
  storageBucket: "guess-the-song-a4993.firebasestorage.app",
  messagingSenderId: "374208203341",
  appId: "1:374208203341:web:645ee83d7ba7d8924caa04"
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const profileStorageKey = 'gts_user_profile';
const authModeStorageKey = 'gts_auth_mode';

function updateAuthButton(profile) {
    if (window.GTSAuthModal && typeof window.GTSAuthModal.syncPlayerMode === 'function') {
        window.GTSAuthModal.syncPlayerMode();
        return;
    }

    const button = document.getElementById('authModalBtn');
    if (!button) return;

    button.replaceChildren();
    if (profile && profile.photoURL) {
        const photo = document.createElement('img');
        photo.alt = '';
        photo.setAttribute('aria-hidden', 'true');
        photo.referrerPolicy = 'no-referrer';
        photo.setAttribute('referrerpolicy', 'no-referrer');
        photo.onerror = () => {
            const avatar = document.createElement('span');
            avatar.textContent = (profile.name || 'G').charAt(0).toUpperCase();
            avatar.style.cssText = 'display:inline-grid;place-items:center;width:24px;height:24px;margin-right:8px;border-radius:50%;background:#7c3aed;color:white;font-size:12px;';
            photo.replaceWith(avatar);
        };
        photo.src = profile.photoURL;
        photo.style.width = '24px';
        photo.style.height = '24px';
        photo.style.borderRadius = '50%';
        photo.style.objectFit = 'cover';
        photo.style.verticalAlign = 'middle';
        photo.style.marginRight = '8px';
        button.appendChild(photo);
    }

    button.appendChild(document.createTextNode(
        profile && profile.name
            ? profile.name
            : (profile ? 'Google user' : (localStorage.getItem(authModeStorageKey) === 'guest' ? '👤 Guest' : '👤 เข้าสู่ระบบ'))
    ));
}

function showSignInError(error) {
    console.error('Google sign-in failed:', error);
    const modal = document.getElementById('authModal');
    const button = document.getElementById('googleSignInBtn');
    if (!modal || !button) return;

    let notice = modal.querySelector('.auth-modal-notice');
    if (!notice) {
        notice = document.createElement('p');
        notice.className = 'auth-modal-notice';
        notice.setAttribute('role', 'status');
        notice.setAttribute('aria-live', 'polite');
        button.insertAdjacentElement('afterend', notice);
    }
    notice.textContent = 'Google sign-in failed. Please try again.';
}

export async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const profile = {
        uid: user.uid,
        name: user.displayName,
        photoURL: user.photoURL,
        email: user.email
    };

    localStorage.setItem(profileStorageKey, JSON.stringify(profile));
    localStorage.setItem(authModeStorageKey, 'google');
    updateAuthButton(profile);

    const modal = document.getElementById('authModal');
    if (modal && modal.open) modal.close();
    return result;
}

export async function signOutGoogle() {
    await signOut(auth);
    localStorage.removeItem(profileStorageKey);
    localStorage.removeItem(authModeStorageKey);
    updateAuthButton(null);
}

export async function submitOnlineScore({ score, artistId, artistName, level }) {
    if (score <= 0) return;

    const user = auth.currentUser;
    return addDoc(collection(db, 'leaderboard'), {
        uid: user ? user.uid : 'guest',
        playerName: (user && user.displayName) ||
            localStorage.getItem('gts_player_name') || 'ผู้เล่นทั่วไป',
        photoURL: (user && user.photoURL) || '',
        score,
        artistId,
        artistName,
        level,
        createdAt: serverTimestamp()
    });
}

export async function fetchOnlineLeaderboard(maxItems = 10) {
    const leaderboardQuery = query(
        collection(db, 'leaderboard'),
        orderBy('score', 'desc'),
        limit(maxItems)
    );
    const snapshot = await getDocs(leaderboardQuery);
    return snapshot.docs.map((entry) => ({
        id: entry.id,
        ...entry.data()
    }));
}

window.GTSFirebase = {
    signInWithGoogle,
    signOutGoogle,
    submitOnlineScore,
    fetchOnlineLeaderboard
};

window.addEventListener('gts:google-signin-request', () => {
    signInWithGoogle().catch(showSignInError);
});

onAuthStateChanged(auth, (user) => {
    try {
        if (user) {
            const profile = {
                uid: user.uid,
                name: user.displayName,
                photoURL: user.photoURL,
                email: user.email
            };
            localStorage.setItem(profileStorageKey, JSON.stringify(profile));
            localStorage.setItem(authModeStorageKey, 'google');
            updateAuthButton(profile);
        } else {
            localStorage.removeItem(profileStorageKey);
            if (localStorage.getItem(authModeStorageKey) === 'google') {
                localStorage.removeItem(authModeStorageKey);
            }
            updateAuthButton(null);
        }
    } catch (error) {
        console.error('Unable to sync Firebase auth state:', error);
    }
});
