try {
  const theme = localStorage.getItem('sayam-theme')
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
} catch {
  // CSS follows the operating system when storage is unavailable.
}
