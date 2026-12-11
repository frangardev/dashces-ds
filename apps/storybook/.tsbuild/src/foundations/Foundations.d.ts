import { type ThemeName } from '@dashces/tokens';
export declare function Colors({ theme }: { theme: ThemeName }): import('react').JSX.Element;
export declare function Typography({ theme }: { theme: ThemeName }): import('react').JSX.Element;
export declare function Spacing({ theme }: { theme: ThemeName }): import('react').JSX.Element;
export declare function Radii({ theme }: { theme: ThemeName }): import('react').JSX.Element;
/** Patrón SVG de una textura, armado solo con tokens chart.texture.N.*. */
export declare function TexturePattern({ theme, index, id }: { theme: ThemeName; index: number; id: string }): import('react').JSX.Element;
export declare function Textures({ theme }: { theme: ThemeName }): import('react').JSX.Element;
