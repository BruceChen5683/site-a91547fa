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
  "skipMain": "Skip to main content",
  "menuLabel": "Menu",
  "credit": "Built with ShipSite",
  "faqTitle": "Before you contact a hospital",
  "finderTitle": "Find your hospital contact",
  "cityLabel": "City",
  "cityEmpty": "Choose a city",
  "channelLabel": "Hospital contact",
  "channelEmpty": "Choose a hospital contact",
  "needCity": "Choose a city first",
  "needChannel": "Choose a hospital contact first",
  "copyList": "Copy inquiry checklist",
  "copied": "Checklist copied",
  "manualCopy": "Select the checklist below and copy it manually.",
  "checked": "Last verified",
  "official": "Official hospital guidance",
  "fallback": "Alternative at the same hospital",
  "checklist": "Your inquiry checklist",
  "hospitalTranslation": "您好，我正准备来华就医。请问贵院接诊从海外前来的患者吗？\n初诊需要准备哪些材料？\n是否提供英语服务？\n贵院会如何确认我的预约时间？",
  "questionEn": "Hello, I am preparing for care in China. Do you accept patients travelling from overseas?\nWhich documents should I prepare for my first visit?\nIs English-language support available?\nHow will you confirm my appointment time?",
  "topic": "Message topic",
  "brokenLink": "Correct a listing",
  "missingChannel": "Suggest a contact",
  "privacyRequest": "Privacy request",
  "replyEmail": "Reply email (optional)",
  "message": "Your message",
  "caution": "Do not include medical records, diagnoses, ID numbers or patient contact details in your message.",
  "send": "Send message",
  "sending": "Sending…",
  "sent": "Message saved for the editors.",
  "tooLong": "Keep your message and reply email under 1,000 characters, then try again.",
  "blank": "Enter a message before sending.",
  "retry": "Your message was not saved. Please try again later.",
  "limited": "Too many messages. Please try again in ten minutes.",
  "finderLink": "Find a hospital contact",
  "contents": "On this page"
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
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
