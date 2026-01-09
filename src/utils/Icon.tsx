import React, { useMemo } from "react"
import { parse } from 'node-html-parser';

interface IconProps {
    icon: string;
    title?: string;
    aria?: boolean;
    [key: string]: any; //restProps
}

// Import all icons synchronously
const iconModules = import.meta.glob('@assets/icons/*.svg', { 
    eager: true, 
    query: '?raw',
    import: 'default' 
});

const getIconSync = (iconName: string): string | null => {

    const key = `/src/assets/icons/${iconName}.svg`;
    const content = iconModules[key];
    
    if (content) {
        return content as string
    };
    
    console.warn(`Icon "${iconName}" not found`);
    return null;
};

const Icon: React.FC<IconProps> = ({icon, title, aria=true, ...restProps}) => {
    const svgContent = useMemo(() => getIconSync(icon), [icon]);

    const { attributes, innerHTML, ariaHidden } = useMemo(() => {
        if (!svgContent) {
            return {
                attributes: null,
                innerHTML: null,
                ariaHidden: true
            };
        }

        try {
            const root = parse(svgContent);
            const svg = root.querySelector('svg');

            if (title) {
                const titleNode = svg?.querySelector('title');
                titleNode?.remove();
            }

            const ICONS_WITHOUT_ARIA_HIDDEN = ['ingenuitycommerce'];
            const ariaHidden = ICONS_WITHOUT_ARIA_HIDDEN.includes(icon) ? false : true;

            return {
                attributes: svg?.attributes,
                innerHTML: svg?.innerHTML,
                ariaHidden
            };
        } catch (err) {
            console.error('Error parsing svg', icon, err);
            return {
                attributes: null,
                innerHTML: null,
                ariaHidden: true
            };
        }
    }, [svgContent, title, icon]);

    const fallbackInnerHTML = '<rect width="24" height="24" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />';
    const fallbackAttributes = {
        xmlns: 'http://www.w3.org/2000/svg',
        fill: 'none',
        viewBox: '0 0 24 24',
        stroke: 'currentColor',
        'aria-hidden': 'true'
    };

    const svgAttributes = { 
        ...(attributes || fallbackAttributes), 
        ...restProps 
    };

    if ('class' in svgAttributes) {
        svgAttributes.className = svgAttributes.class;
        delete svgAttributes.class;
    }

    return <svg
        {...svgAttributes}
        aria-hidden={ariaHidden}
        dangerouslySetInnerHTML={{ __html: innerHTML || fallbackInnerHTML }}
    >
        {title && <title>{title}</title>}
    </svg>
}

export default Icon