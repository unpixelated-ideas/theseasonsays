export const locales = {
  en: { route: '', nativeName: 'English', englishName: 'English', format: 'en-US' },
  ko: { route: 'ko', nativeName: '한국어', englishName: 'Korean', format: 'ko-KR' },
  ga: { route: 'ga', nativeName: 'Gaeilge', englishName: 'Irish', format: 'ga-IE' },
  jje: { route: 'jje', nativeName: '제주어', englishName: 'Jeju', format: 'ko-KR',
    iso6393: 'jje', tag: 'jje', script: 'Hang', direction: 'ltr' },
};

export const site = {
  defaultLanguage:'en',
  feedbackForms:{en:'https://forms.gle/TR5WaPY5x54ydN3b6',ga:'https://forms.gle/c3wNdESCLRCRKVAdA',ko:'https://forms.gle/CDfqyY21hPFvMMQ77',jje:'https://forms.gle/CDfqyY21hPFvMMQ77'},
  languageRoutes:Object.fromEntries(Object.entries(locales).map(([tag, {route}]) => [tag, route])),
  productionBaseURL:'https://unpixelated-ideas.github.io/theseasonsays/',
  previewImage:'previewimage.png',
  productName: {en:'The Season Says',ko:'계절이 말한다',ga:'Deir an Séasúr',jje:'계절이 ᄀᆞᆯ아 주는 말'},
  tagline: {en:'Decorate. Celebrate. Enjoy.',ko:'꾸미고. 기념하고. 즐기세요.',ga:'Maisigh. Ceiliúir. Bain taitneamh as.',jje:'꾸며 봅서. 기려 봅서. 즐겨 봅서.'},
  metadataDescription: {en:'A thoughtful guide to the seasons, holidays, and small pleasures of right now.',ko:'지금의 계절과 명절, 일상의 작은 즐거움을 위한 안내.',ga:'Treoir do na séasúir, na féilte agus pléisiúir bheaga an lae.',jje:'지금 철에 맞는 명절이영 먹을 거, 하루하루 즐길 거를 알아보는 길잡이.'},
  fallbackBackground: {light:'#E5E9DE',dark:'#202820'},
  fallbackPalette: {light:{background:'#E5E9DE',text:'#28392C',slider:'#536D43'},dark:{background:'#202820',text:'#E3E8D9',slider:'#C1D0A5'}},
  minYear:1900, maxYear:2127,
};

export const supportedLanguages=Object.keys(site.languageRoutes);
export const languagePath=language=>site.languageRoutes[language] ? `${site.languageRoutes[language]}/` : '';
export const canonicalURL=language=>new URL(languagePath(language),site.productionBaseURL).href;
// The module location identifies the mount point on localhost and any static host.
export const applicationBaseURL=new URL('../../',import.meta.url);
export function languageFromPath(pathname,basePath=applicationBaseURL.pathname){
  const relative=pathname.startsWith(basePath)?pathname.slice(basePath.length):'';
  return supportedLanguages.find(language=>relative===languagePath(language)||relative===`${languagePath(language)}index.html`)||site.defaultLanguage;
}
