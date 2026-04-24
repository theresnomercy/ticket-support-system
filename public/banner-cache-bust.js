// Force banner image to reload by updating the background image with a timestamp
(function() {
  function updateBanner() {
    const header = document.querySelector('.header');
    if (header) {
      const timestamp = new Date().getTime();
      const bannerUrl = `/images/banner.png?v=${timestamp}`;
      // Remove existing background image first
      header.style.backgroundImage = '';
      // Force reflow
      header.offsetHeight;
      // Set new background image
      header.style.backgroundImage = `url('${bannerUrl}')`;
    }
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateBanner);
  } else {
    updateBanner();
  }
})();

