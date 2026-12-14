import type {SiteConfig} from '../../lib/site-config';
export function chromeConfig({language,brandLogo,brandName,nav,footerNote,footerGroups}:SiteConfig){
  return {language,brandLogo,brandName,nav,footerNote,footerGroups};
}
