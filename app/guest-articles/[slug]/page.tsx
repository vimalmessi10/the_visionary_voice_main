import { redirect } from 'next/navigation'

export default async function GuestArticleLegacyRoute(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  redirect(`/articles/${encodeURIComponent(slug)}`)
}
