/**
 * LIFTKIT COMPONENT. Not a Base UI component: Base UI has no icons, so LiftKit builds this one itself.
 */
"use client";

import { createContext, useContext, type ComponentType, type ReactNode, type SVGProps } from "react";

/** An svg component. Paint it with currentColor so it follows the text color. */
export type LkCustomIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const CustomIconsContext = createContext<Record<string, LkCustomIconComponent>>({});

/**
 * Registers your own icons, by name, for every Icon, IconButton, Button and Badge below it. Keep the icons in your
 * own project (not in node_modules, where an update would overwrite them) and wrap your app once. A name you
 * register wins over a lucide icon with the same name.
 *
 * Add the names to the type with a global declaration in your project: `interface LkCustomIcons { github: true }`.
 *
 * @param icons - Icon components by name, each an svg that uses currentColor
 * @param children - Your app
 */
export function IconProvider({
  icons,
  children,
}: {
  icons: Record<string, LkCustomIconComponent>;
  children: ReactNode;
}) {
  return <CustomIconsContext.Provider value={icons}>{children}</CustomIconsContext.Provider>;
}

/** The icons registered by the nearest IconProvider. */
export function useCustomIcons() {
  return useContext(CustomIconsContext);
}
