"use client";

import { createContext, useContext, type ReactNode } from "react";

export type VizdownLocale = "zh" | "en";

const VizdownLocaleContext = createContext<VizdownLocale>("en");

export function VizdownLocaleProvider({
  locale,
  children,
}: {
  locale: VizdownLocale;
  children: ReactNode;
}) {
  return <VizdownLocaleContext.Provider value={locale}>{children}</VizdownLocaleContext.Provider>;
}

/** Active display locale for Vizdown extension components; defaults to `"en"` without a Provider. */
export function useVizdownLocale(): VizdownLocale {
  return useContext(VizdownLocaleContext);
}
