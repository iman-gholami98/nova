import { useShop } from "../stores/shop";

export function translate(english: boolean, fa: string, en: string): string {
  return english ? en : fa;
}

export function useLocale() {
  const english = useShop((state) => state.english);
  const setEnglish = useShop((state) => state.setEnglish);

  return {
    english,
    setEnglish,
    dir: english ? ("ltr" as const) : ("rtl" as const),
    lang: english ? ("en" as const) : ("fa" as const),
    t: (fa: string, en: string) => (english ? en : fa),
  };
}
