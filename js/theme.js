(function () {
    var themeToggleBtn = document.getElementById('themeToggleBtn');

    if (!themeToggleBtn) return;

    function updateThemeToggleIcon() {
        themeToggleBtn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
    }

    updateThemeToggleIcon();
    themeToggleBtn.addEventListener('click', function () {
        var nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('gts_theme', nextTheme);
        updateThemeToggleIcon();
    });
}());
