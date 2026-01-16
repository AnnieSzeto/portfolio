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

  return <button id="language-switch" className="flex h-full px-2 gap-2 items-center cursor-pointer text-sm" onClick={openLangSettings}>
    <Icon icon={`flag-${currentLangugage}`} className="h-6 w-6"/>
    {i18n(() => lang.nav.lang)}
  </button>
}

export default LangSwitcher