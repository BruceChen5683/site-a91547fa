import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {HeroTool,Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {BookingFinder,JiahuiShortcut} from './BookingFinder';
import {uiStringsFor} from '../../lib/ui-strings';
import {CopySection} from './Reading';
export default function HomePage({config,content,route}:NativeRouteProps){const t=uiStringsFor('en');return <><SiteHeader config={chromeConfig(config)} currentPath={route.path}/><main id="main-content"><HeroTool id="hospital-contacts" title={content.h1} lead={content.heroText}><BookingFinder t={t}/></HeroTool>{content.sections?.map((s,i)=><div key={s.id}>{i===content.sections.length-1&&!!content.faq?.length&&<Section title={t.faqTitle}>{content.faq.map(q=><details key={q.question}><summary>{q.question}</summary><p className="max-w-prose">{q.answer}</p></details>)}</Section>}<Section id={s.id==='booking-finder'?'hospital-directory':s.id} title={s.title}><CopySection section={s} grouped/>{s.id==='jiahui-department'&&<JiahuiShortcut/>}</Section></div>)}</main><SiteFooter config={chromeConfig(config)}/></>}
