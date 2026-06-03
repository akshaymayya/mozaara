import React from 'react'

type LexicalNode = {
  type?: string
  text?: string
  children?: LexicalNode[]
  tag?: string
  format?: number
  listType?: string
}

/** Extract plain text from Payload Lexical JSON for excerpts and fallbacks */
export function lexicalToPlainText(content: unknown): string {
  if (!content) return ''
  if (typeof content === 'string') return content
  const root = (content as { root?: LexicalNode }).root ?? (content as LexicalNode)
  const parts: string[] = []

  function walk(node: LexicalNode) {
    if (node.text) parts.push(node.text)
    node.children?.forEach(walk)
  }

  if (root.children) root.children.forEach(walk)
  else walk(root)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

function renderNode(node: LexicalNode, key: number): React.ReactNode {
  if (node.type === 'text' || node.text) {
    return <span key={key}>{node.text}</span>
  }

  const children = node.children?.map((child, i) => renderNode(child, i))

  switch (node.type) {
    case 'heading':
      if (node.tag === 'h2') return <h2 key={key} className="editorial-h2">{children}</h2>
      if (node.tag === 'h3') return <h3 key={key} className="editorial-h3">{children}</h3>
      return <h2 key={key} className="editorial-h2">{children}</h2>
    case 'paragraph':
      return (
        <p key={key} className="editorial-paragraph">
          {children}
        </p>
      )
    case 'list':
      return node.listType === 'number' ? (
        <ol key={key} className="editorial-list list-decimal">
          {children}
        </ol>
      ) : (
        <ul key={key} className="editorial-list list-disc">
          {children}
        </ul>
      )
    case 'listitem':
      return <li key={key}>{children}</li>
    case 'quote':
      return (
        <blockquote key={key} className="editorial-quote">
          {children}
        </blockquote>
      )
    case 'link':
      return <span key={key}>{children}</span>
    default:
      if (children?.length) return <div key={key}>{children}</div>
      return null
  }
}

/** Render Lexical rich text for article body */
export function LexicalContent({ content }: { content: unknown }) {
  const plain = lexicalToPlainText(content)
  if (!content || (typeof content === 'object' && !('root' in (content as object)))) {
    if (plain) {
      return (
        <div className="editorial-body space-y-6">
          {plain.split(/\n\n+/).map((p, i) => (
            <p key={i} className="editorial-paragraph">
              {p}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const root = (content as { root?: LexicalNode }).root
  if (!root?.children?.length) {
    return (
      <div className="editorial-body space-y-6">
        <p className="editorial-paragraph">{plain}</p>
      </div>
    )
  }

  return (
    <div className="editorial-body space-y-6">
      {root.children.map((node, i) => renderNode(node, i))}
    </div>
  )
}
