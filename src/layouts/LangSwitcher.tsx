import Icon from '@utils/Icon';
import { useI18n } from 'src/hooks/usei18n';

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
		window.components.modal.open('language-settings', {});
	};

	return (
		<button
			id="language-switch"
			className="header-link flex h-full cursor-pointer items-center gap-2 px-2 text-sm md:text-base"
			onClick={openLangSettings}
		>
			<Icon icon={`flag-${currentLangugage}`} className="h-6 w-6 md:h-8 md:w-8" />
			<Icon icon="circle" className="h-[3px] w-[3px] md:h-[5px] md:w-[5px]" />
			{i18n(() => lang.header.settings.language)}
		</button>
	);
};

export default LangSwitcher;
