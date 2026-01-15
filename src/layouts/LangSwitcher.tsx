import Icon from "@utils/Icon";
import { useI18n } from "src/hooks/usei18n";

interface LangSwitcherProps {
  i18n: (callback: () => string, ...params: any[]) => string;
  lang: any;
  currentLangugage: string;
}

export const LangSwitcher: React.FC<LangSwitcherProps> = ({
  i18n: serverI18n,
  lang: serverLang,
  currentLangugage
}) => {
  const { i18n, lang } = useI18n(serverI18n, serverLang);

  const openLangSettings = () => {
    window.components.modal.open('language-settings', {})
  }

  return <button onClick={openLangSettings}>
    <Icon icon={`flag-${currentLangugage}`} className="h-8 w-8"/>
    {i18n(() => lang.button.text)}
    {currentLangugage}
  </button>
}

export default LangSwitcher