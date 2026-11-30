
// Button that switched between light and dark mode, translated from color-modes.js in Subapp 1
// (adapted from Bootstrap's docs: https://getbootstrap.com/docs/5.3/customize/color-modes/).
// The CSS in index.css only shows the icon of the mode you switch to.
export default function ThemeToggle() {
    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-bs-theme')
        const next = current === 'dark' ? 'light' : 'dark'
        localStorage.setItem('theme', next)
        document.documentElement.setAttribute('data-bs-theme', next)
    }

    return (
        <button type="button" className="btn" onClick={toggleTheme} aria-label="Switch color mode">
            <i className="bi bi-sun theme-icon-sun" aria-hidden="true"></i>
            <i className="bi bi-moon-fill theme-icon-moon" aria-hidden="true"></i>
        </button>
    )
}