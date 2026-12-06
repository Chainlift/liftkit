import type { IconName } from "lucide-react/dynamic";

export {};

declare global {
  /**
   * Your own icons, by name. Add them in your project with a global declaration, for example
   * `interface LkCustomIcons { github: true }`, and register the svg components with IconProvider.
   */
  interface LkCustomIcons {}

  /** Any lucide icon name, or the name of an icon you registered. */
  type LkIconName = IconName | keyof LkCustomIcons;
}
