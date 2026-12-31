import { useState } from 'react'
import type { Lang } from './Links'
export function Code({ text, lang = 'en' }: { text: string; lang?: Lang }) {
  const t = (en: string, fa: string) => (lang === 'fa' ? fa : en)
  const [label, setLabel] = useState(t('Copy', 'کپی'))
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setLabel(t('Copied!', 'کپی شد'))
    } catch {
      setLabel(t('Select text to copy', 'متن را انتخاب و کپی کنید'))
    }
    setTimeout(() => setLabel(t('Copy', 'کپی')), 1800)
  }
  return (
    <div className="code" dir="ltr">
      <button onClick={copy}>{label}</button>
      <pre>
        <code>{text}</code>
      </pre>
    </div>
  )
}
