// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
 skipMain:'跳至正文', menuLabel:'菜单', credit:'由 ShipSite 构建', faqTitle:'联系院方前的常见问题',
 finderTitle: '找对院方入口', cityLabel:'选择就诊城市', cityEmpty:'请选择城市', channelLabel:'选择院方入口', channelEmpty:'请选择院方入口', needCity:'请先选择城市', needChannel:'请先选择院方入口', copyList:'复制中英文询问清单', copied:'已复制询问清单', manualCopy:'未能自动复制，请选中下方清单并复制。', checked:'核验日期', official:'查看院方说明', fallback:'同院备用渠道', checklist:'中英文询问清单', questionZh:'您好，我想了解贵院的就诊安排。是否接诊从海外前来的患者？首次就诊需要准备哪些材料？是否提供英语服务？请问如何确认预约时间？', questionEn:'Hello, do you accept patients travelling from overseas? Which documents should I prepare for a first visit? Is English-language support available? How can I confirm the appointment time?',

 topic:'留言主题', brokenLink:'纠正入口', missingChannel:'建议补充', privacyRequest:'隐私请求', replyEmail:'你的回复邮箱', message:'留言内容', caution:'不要填写病历、诊断、证件号码或患者联系方式。', send:'提交留言', sending:'正在提交…', sent:'留言已保存，编辑可在收件箱查看。', tooLong:'留言和回复邮箱合计不能超过 1000 字，请缩短后再试。', blank:'请填写留言内容。', retry:'留言未保存，请稍后重试。', limited:'留言次数较多，请在十分钟后再试。', finderLink:'来华就医预约导航', contents:'本页目录',
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
  en: {skipMain: "Skip to main content", menuLabel: "Menu", credit: "Built with ShipSite"},
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
