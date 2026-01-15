interface LanguageSettingsModalProps {
  data: {};
}

const LanguageSettingsModal: React.FC<LanguageSettingsModalProps> = ({ data

}) => {
  const { i18n, lang, currentLang } = window;

  const languages = [
    { code: "en", name: "English" },
    { code: "cn", name: "简体中文" },
    { code: "hk", name: "繁體中文" },
  ];

  const changeLanguage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    document.cookie = `lang=${newLang}; path=/; max-age=31536000`;
    window.location.reload();
  }

  return (
    <div
      id="wordle-modal-content"
      className="mx-4 md:mx-6 flex flex-col gap-6 md:w-80 min-h-50 flex flex-col items-center justify-center"
      role="dialog"
      aria-modal={true}
    >
        {i18n(() => lang.nav.home)}
      <div className="language-dropdown">
        <select id="lang-select" value={currentLang} onChange={changeLanguage}>
          {languages.map((lang, index) => (
            <option key={index} value={lang.code} selected={lang.code === currentLang}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LanguageSettingsModal;
