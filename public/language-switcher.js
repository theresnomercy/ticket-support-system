// Language Switcher
(function() {
  let currentLang = localStorage.getItem('language') || 'ar';
  
  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    
    // Update HTML lang and dir attributes
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    
    // Translate all elements
    translatePage();
    
    // Update language switcher buttons
    updateLanguageSwitcher();
    
    // Dispatch event for other scripts to listen
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: lang } }));
  }
  
  function translatePage() {
    // Translate elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      if (translations[currentLang] && translations[currentLang][key]) {
        element.textContent = translations[currentLang][key];
      }
    });
    
    // Translate elements with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      if (translations[currentLang] && translations[currentLang][key]) {
        element.placeholder = translations[currentLang][key];
      }
    });
    
    // Translate elements with data-i18n-title
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      if (translations[currentLang] && translations[currentLang][key]) {
        element.title = translations[currentLang][key];
      }
    });
    
    // Translate page title
    const titleKey = document.querySelector('meta[name="i18n-title"]');
    if (titleKey) {
      const key = titleKey.getAttribute('content');
      if (translations[currentLang] && translations[currentLang][key]) {
        document.title = translations[currentLang][key];
      }
    }
  }
  
  function updateLanguageSwitcher() {
    const switcher = document.getElementById('language-switcher');
    if (!switcher) return;
    
    const arBtn = switcher.querySelector('.lang-btn-ar');
    const enBtn = switcher.querySelector('.lang-btn-en');
    
    if (arBtn && enBtn) {
      if (currentLang === 'ar') {
        arBtn.classList.add('active');
        enBtn.classList.remove('active');
      } else {
        enBtn.classList.add('active');
        arBtn.classList.remove('active');
      }
    }
  }
  
  function getTranslation(key) {
    return translations[currentLang] && translations[currentLang][key] 
      ? translations[currentLang][key] 
      : key;
  }
  
  // Initialize on page load
  document.addEventListener('DOMContentLoaded', function() {
    setLanguage(currentLang);
    
    // Add event listeners to language switcher buttons
    const arBtn = document.querySelector('.lang-btn-ar');
    const enBtn = document.querySelector('.lang-btn-en');
    
    if (arBtn) {
      arBtn.addEventListener('click', function(e) {
        e.preventDefault();
        setLanguage('ar');
      });
    }
    
    if (enBtn) {
      enBtn.addEventListener('click', function(e) {
        e.preventDefault();
        setLanguage('en');
      });
    }
  });
  
  // Expose functions globally for use in other scripts
  window.i18n = {
    setLanguage: setLanguage,
    getTranslation: getTranslation,
    currentLang: function() { return currentLang; }
  };
})();

