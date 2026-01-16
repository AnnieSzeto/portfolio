import CustomSelect from "@components/CustomSelect";
import { siteConfig } from "@config/site";
import Icon from "@utils/Icon";

interface LanguageSettingsModalProps {
  data: {};
}

const LanguageSettingsModal: React.FC<LanguageSettingsModalProps> = ({
  data,
}) => {
  const { i18n, lang, currentLang } = window;

  const changeLanguage = (e: string) => {
    console.log(e);
    const newLang = e;
    document.cookie = `lang=${newLang}; path=/; max-age=31536000`;
    window.location.reload();
  };

  const languages = [...siteConfig.languages.options];
  return (
    <div
      id="settings-modal-content"
      className="px-6 md:px-12 flex flex-col gap-6 md:w-100 min-h-60 py-10 flex flex-col items-center justify-center cursor-auto"
      role="dialog"
      aria-modal={true}
    >
      <h2 className="text-xl">{i18n(() => lang.modal.languagemodal.title)}</h2>
      {i18n(() => lang.modal.languagemodal.language)}
      <fieldset className="flex gap-10 items-center">
        {languages.map((option) => (
          <label className="radio-lang flex flex-col items-center gap-2 cursor-pointer">
            <div className="flex items-center justify-center">
              <input
                style={
                  {
                    "--selected": `${option.code == currentLang ? 1 : 0}`,
                  } as React.CSSProperties
                }
                type="radio"
                name="radio"
                className="radio-lang-input"
                value={option.code}
                defaultChecked={option.code === currentLang}
                onChange={(e) => changeLanguage(e.target.value)}
              />
              <Icon icon={`flag-${option.code}`} class="absolute h-10 w-10" />
            </div>
            {option.name}
          </label>
        ))}
      </fieldset>
    </div>
  );
};

export default LanguageSettingsModal;
