'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveGuestArticle } from '@/lib/actions/guest-articles'

type EditableGuestArticle = { id: string; title: string; excerpt: string; author: string; category: string; content: string; published: boolean }

export function GuestArticleEditor({ article, onSaved }: { article?: EditableGuestArticle; onSaved: (notice: string) => void }) {
  const router = useRouter()
  const [id] = useState(() => article?.id ?? crypto.randomUUID())
  const [title, setTitle] = useState(article?.title ?? '')
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? '')
  const [author, setAuthor] = useState(article?.author ?? '')
  const [category, setCategory] = useState(article?.category ?? '')
  const [content, setContent] = useState(article?.content ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function save(published: boolean) {
    setBusy(true)
    setMessage('')
    try {
      await saveGuestArticle({ id, title, excerpt, author, category, content, published })
      router.refresh()
      onSaved(published ? `“${title.trim()}” is published in Articles.` : article?.published ? `“${title.trim()}” updated.` : `Draft “${title.trim()}” saved.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The article could not be saved. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <form className="upload-form" onSubmit={(event) => { event.preventDefault(); void save(false) }}>
    <div className="upload-form-heading">
      <div><span className="eyebrow">Contributor articles</span><h3 className="editorial">{article ? 'Edit article' : 'Add an article'}</h3></div>
      <p>Write and publish contributor articles separately from the editorial blog.</p>
    </div>
    <div className="upload-fields">
      <label className="admin-field wide">Article title<input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A clear, engaging headline" /></label>
      <label className="admin-field">Author<input maxLength={120} value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Author name" /></label>
      <label className="admin-field">Topic<input maxLength={60} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Leadership, technology…" /></label>
      <label className="admin-field wide">Summary<textarea rows={2} maxLength={400} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} placeholder="A short introduction shown in the Articles archive." /></label>
      <label className="admin-field wide">Article<textarea rows={18} maxLength={200_000} value={content} onChange={(event) => setContent(event.target.value)} placeholder={'Write the article here.\n\nUse ## for headings, **bold**, *italic*, [link](https://example.com), > for quotes, and - for lists.'} /></label>
    </div>
    {message && <p className="form-message is-error" role="alert">{message}</p>}
    <div className="edit-issue-bar-actions">
      <button className="secondary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : article?.published ? 'Unpublish and save draft' : 'Save draft'}</button>
      <button className="primary-button" type="button" disabled={busy} onClick={(event) => {
        const form = event.currentTarget.form
        if (form?.reportValidity()) void save(true)
      }}>{busy ? 'Saving…' : article?.published ? 'Update article' : 'Publish article'}</button>
    </div>
  </form>
}
