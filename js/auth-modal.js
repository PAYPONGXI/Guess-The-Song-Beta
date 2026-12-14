(function () {
    var openButton = document.getElementById('authModalBtn');
    var modal = document.getElementById('authModal');

    if (!openButton || !modal) return;

    var closeButton = modal.querySelector('.auth-modal-close');
    var guestPlayButton = document.getElementById('guestPlayBtn');
    var googleSignInButton = document.getElementById('googleSignInBtn');
    var profileStorageKey = 'gts_user_profile';
    var authModeStorageKey = 'gts_auth_mode';
    var playerNameStorageKey = 'gts_player_name';
    var userActions = openButton.parentElement;
    var profileContainer = document.createElement('div');
    profileContainer.className = 'auth-profile-wrap';
    userActions.insertBefore(profileContainer, openButton);
    profileContainer.appendChild(openButton);
    openButton.setAttribute('aria-haspopup', 'true');
    openButton.setAttribute('aria-expanded', 'false');
    var accountMenu = document.createElement('div');
    accountMenu.id = 'userAccountMenu';
    accountMenu.className = 'user-account-menu';
    accountMenu.hidden = true;
    accountMenu.setAttribute('aria-label', 'User account menu');
    profileContainer.appendChild(accountMenu);

    function getSavedProfile() {
        var savedProfile = localStorage.getItem(profileStorageKey);
        if (!savedProfile) return null;

        try {
            var profile = JSON.parse(savedProfile);
            return profile && typeof profile.name === 'string' && profile.name.trim()
                ? profile
                : null;
        } catch (error) {
            console.warn('Unable to read the saved user profile.', error);
            return null;
        }
    }

    function getCurrentProfile() {
        if (localStorage.getItem(authModeStorageKey) === 'guest') {
            var guestName = localStorage.getItem(playerNameStorageKey);
            if (!guestName || !guestName.trim()) {
                guestName = 'Guest Player';
                localStorage.setItem(playerNameStorageKey, guestName);
            }
            return { name: guestName.trim(), email: 'Guest Account', isGuest: true };
        }
        return getSavedProfile();
    }

    function createAvatar(profile, className) {
        var avatar = document.createElement('span');
        var name = profile.name.trim();
        var initial = name.charAt(0).toUpperCase();
        var colorSeed = name.charCodeAt(0) || 0;
        avatar.className = className;
        avatar.textContent = initial;
        avatar.style.backgroundColor = 'hsl(' + (colorSeed * 37 % 360) + ', 58%, 42%)';
        avatar.setAttribute('aria-hidden', 'true');

        if (typeof profile.photoURL === 'string' && profile.photoURL.trim()) {
            var photo = document.createElement('img');
            photo.alt = '';
            photo.referrerPolicy = 'no-referrer';
            photo.setAttribute('referrerpolicy', 'no-referrer');
            photo.onerror = function () {
                photo.remove();
            };
            photo.src = profile.photoURL;
            avatar.appendChild(photo);
        }

        return avatar;
    }

    function renderAccountMenu(profile) {
        accountMenu.replaceChildren();

        var header = document.createElement('div');
        header.className = 'user-account-header';

        var details = document.createElement('div');
        details.className = 'user-account-details';
        var name = document.createElement('strong');
        name.textContent = profile.name.trim();
        var email = document.createElement('span');
        email.textContent = typeof profile.email === 'string' && profile.email.trim()
            ? profile.email
            : 'Google account';

        details.append(name, email);
        header.append(createAvatar(profile, 'user-account-avatar'), details);
        accountMenu.appendChild(header);

        var profileLink = document.createElement('a');
        profileLink.className = 'user-account-row';
        profileLink.href = 'profile.html';
        profileLink.textContent = '👤 โปรไฟล์ของฉัน';
        accountMenu.appendChild(profileLink);

        var leaderboardLink = document.createElement('a');
        leaderboardLink.className = 'user-account-row';
        leaderboardLink.href = 'leaderboard.html';
        leaderboardLink.textContent = '🏆 ตารางอันดับ';
        accountMenu.appendChild(leaderboardLink);

        var logoutButton = document.createElement('button');
        logoutButton.type = 'button';
        logoutButton.id = 'logoutBtn';
        logoutButton.className = 'user-account-row user-account-logout';
        logoutButton.textContent = 'Logout';
        accountMenu.appendChild(logoutButton);

        logoutButton.addEventListener('click', function () {
            logoutButton.disabled = true;
            if (profile.isGuest) {
                localStorage.removeItem(authModeStorageKey);
                closeAccountMenu();
                syncPlayerMode();
                return;
            }

            var firebaseApi = window.GTSFirebase;
            if (!firebaseApi || typeof firebaseApi.signOutGoogle !== 'function') {
                logoutButton.disabled = false;
                console.error('Firebase sign-out is not available.');
                return;
            }

            firebaseApi.signOutGoogle().then(function () {
                localStorage.removeItem(profileStorageKey);
                localStorage.removeItem(authModeStorageKey);
                closeAccountMenu();
                syncPlayerMode();
            }).catch(function (error) {
                logoutButton.disabled = false;
                console.error('Unable to sign out of Firebase Auth.', error);
            });
        });
    }

    function closeAccountMenu() {
        accountMenu.hidden = true;
        openButton.setAttribute('aria-expanded', 'false');
    }

    function toggleAccountMenu(profile) {
        if (!accountMenu.hidden) {
            closeAccountMenu();
            return;
        }

        renderAccountMenu(profile);
        accountMenu.hidden = false;
        openButton.setAttribute('aria-expanded', 'true');
    }

    function syncPlayerMode() {
        var profile = getCurrentProfile();
        openButton.replaceChildren();

        if (profile) {
            if (profile.isGuest) {
                openButton.textContent = '👤 ' + profile.name;
                closeAccountMenu();
                return;
            }
            openButton.append(createAvatar(profile, 'user-account-button-avatar'));
            openButton.appendChild(document.createTextNode(profile.name.trim()));
            return;
        }

        openButton.textContent = '👤 เข้าสู่ระบบ';
        closeAccountMenu();
    }

    openButton.addEventListener('click', function () {
        var profile = getCurrentProfile();
        if (profile) {
            toggleAccountMenu(profile);
        } else if (!modal.open) {
            modal.showModal();
        }
    });

    document.addEventListener('click', function (event) {
        if (!accountMenu.hidden &&
            !accountMenu.contains(event.target) &&
            !openButton.contains(event.target)) {
            closeAccountMenu();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !accountMenu.hidden) {
            closeAccountMenu();
            openButton.focus();
        }
    });

    if (closeButton) {
        closeButton.addEventListener('click', function () {
            modal.close();
        });
    }

    modal.addEventListener('click', function (event) {
        if (event.target === modal) modal.close();
    });

    if (guestPlayButton) {
        guestPlayButton.addEventListener('click', function () {
            var guestName = localStorage.getItem(playerNameStorageKey);
            if (!guestName || !guestName.trim()) {
                localStorage.setItem(playerNameStorageKey, 'Guest Player');
            }
            localStorage.setItem(authModeStorageKey, 'guest');
            syncPlayerMode();
            modal.close();
        });
    }

    if (googleSignInButton) {
        googleSignInButton.addEventListener('click', function () {
            window.dispatchEvent(new Event('gts:google-signin-request'));
        });
    }

    syncPlayerMode();
    window.GTSAuthModal = { syncPlayerMode: syncPlayerMode };
}());