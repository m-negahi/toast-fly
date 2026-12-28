import { useState } from 'react'
export function Code({ text }: { text: string }) {
  const [label, setLabel] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copied!')
    } catch {
      setLabel('Select text to copy')
    }
    setTimeout(() => setLabel('Copy'), 1800)
  }
  return (
    <div className="code">
      <button onClick={copy}>{label}</button>
      <pre>
        <code>{text}</code>
      </pre>
    </div>
  )
}
