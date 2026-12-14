import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {CopySection,Inline} from './Reading';
export default function CookiesPage({config,content}:NativeRouteProps){return <><SiteHeader config={chromeConfig(config)}/><main id="main-content" className="inner cookies"><header className="inner-head"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p></header><div className="method-notes">{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><CopySection section={s}/></Section>)}</div></main><SiteFooter config={chromeConfig(config)}/></>}
