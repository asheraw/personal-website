import {useEffect, useMemo, useRef, useState} from 'react'
import {set, useClient} from 'sanity'
import type {ArrayOfObjectsInputProps} from 'sanity'
import {Button, Card, Flex, Select, Stack, Text, TextInput} from '@sanity/ui'
import {AddIcon} from '@sanity/icons/Add'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {LaunchIcon} from '@sanity/icons/Launch'
import {PinIcon} from '@sanity/icons/Pin'
import {PinFilledIcon} from '@sanity/icons/PinFilled'
import {TrashIcon} from '@sanity/icons/Trash'
import {urlFor} from '../lib/image'
import {addCard, moveCard, removeCard} from '../lib/linkOrder'
import {ImageCropDialog, ImageLibraryDialog, type ImageCrop} from './LinkImageTools'

type LinkItem = {
  _key: string
  _type: 'linkItem'
  image?: {_type: 'image'; asset?: {_type: 'reference'; _ref: string}; alt?: string; crop?: ImageCrop}
  linkType: 'post' | 'page' | 'external'
  post?: {_type: 'reference'; _ref: string}
  page?: {_type: 'reference'; _ref: string}
  label?: string
  externalUrl?: string
  pinned?: boolean
}

type PostRow = {_id: string; title: string; imageRef: string | null; scheduled?: string}

const POST_FIELDS = `{_id, title, "imageRef": mainImage.asset._ref, "scheduled": select(_id in path("drafts.**") => scheduledPublishAt)}`
// Published posts, plus drafts that have a publish time set. A card pointing at a scheduled post
// stays off the live page until that post goes out, then appears by itself.
const PICKABLE_POSTS = `_type == "post" && (!(_id in path("drafts.**")) || defined(scheduledPublishAt)) && !defined(trashedAt) && defined(slug.current)`
const NEWEST_FIRST = `order(coalesce(scheduledPublishAt, publishedAt) desc)`

// Raw results carry "drafts." ids; cards always reference the plain post id.
const plainIds = (rows: PostRow[]) => rows.map((r) => ({...r, _id: r._id.replace(/^drafts\./, '')}))

function randomKey() {
  return Math.random().toString(36).slice(2, 10)
}

function imageFrom(assetId: string, alt?: string): LinkItem['image'] {
  return {_type: 'image', asset: {_type: 'reference', _ref: assetId}, alt}
}

// What still stops this card from showing on the live page (the same two things it checks).
function problem(item: LinkItem): string | null {
  if (item.linkType === 'post' && !item.post?._ref) return 'No post'
  if (item.linkType === 'page' && !item.page?._ref) return 'No page'
  if (item.linkType === 'external' && !item.externalUrl) return 'No URL'
  if (!item.image?.asset?._ref) return 'No image'
  return null
}

const badge: React.CSSProperties = {
  position: 'absolute',
  top: 4,
  padding: '2px 6px',
  borderRadius: 10,
  fontSize: 10,
  fontWeight: 700,
  lineHeight: '14px',
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  color: '#fff',
}

// Grid on the left, editor on the right and sticky so it stays on screen however long the grid
// gets. In a narrow pane (or on a phone) the editor becomes a sheet stuck to the bottom instead.
const LAYOUT_CSS = `
  .lp-wrap { container-type: inline-size; }
  .lp-cols { display: flex; gap: 12px; align-items: flex-start; }
  .lp-grid { flex: 1.2 1 0; min-width: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
  .lp-side { flex: 1 1 0; min-width: 0; position: sticky; top: 0; max-height: calc(100vh - 200px); overflow-y: auto; }
  .lp-tile:focus-visible { outline: 2px solid #2276fc; outline-offset: -2px; }
  @container (max-width: 520px) {
    .lp-cols { flex-direction: column; align-items: stretch; }
    .lp-grid { flex: none; }
    .lp-side { flex: none; top: auto; bottom: 0; max-height: 55vh; z-index: 2; }
    .lp-side-empty { display: none; }
  }
`

// A 3-column preview grid matching the live /link page almost exactly --
// same aspect-[3/4] tiles, same title overlay -- instead of Sanity's
// built-in `layout: 'grid'` array option, which auto-fits tiles by panel
// width (however many ~100px tiles happen to fit, not a fixed count) and
// so can't be pinned to a real "3, like the live page" match (Asher's own
// ask, 2026-09-06). Owns the whole array (add/remove/reorder/edit) the
// same way DataGridInput.tsx does, rather than a lighter customization --
// Sanity doesn't offer a documented way to keep its own default per-item
// edit dialog while only swapping the grid's own column count.
export function LinkPageItemsInput(props: ArrayOfObjectsInputProps) {
  const {value, onChange} = props
  const items = (value ?? []) as LinkItem[]
  const client = useClient({apiVersion: '2026-07-22'})
  // "raw" so scheduled drafts are visible to the post picker.
  const postClient = useMemo(() => client.withConfig({perspective: 'raw'}), [client])

  const [posts, setPosts] = useState<Record<string, PostRow>>({})
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [dragKey, setDragKey] = useState<string | null>(null)
  const [overKey, setOverKey] = useState<string | null>(null)
  const [postSearch, setPostSearch] = useState('')
  const [postResults, setPostResults] = useState<PostRow[]>([])
  const [pageList, setPageList] = useState<PostRow[]>([])
  const [uploading, setUploading] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [cropOpen, setCropOpen] = useState(false)
  const editing = items.find((i) => i._key === editingKey) ?? null
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const refIds = items.map((i) => (i.linkType === 'post' ? i.post?._ref : i.linkType === 'page' ? i.page?._ref : undefined)).filter(Boolean)
    if (refIds.length === 0) return
    postClient
      .fetch<PostRow[]>(`*[_id in $ids]${POST_FIELDS}`, {ids: refIds.flatMap((id) => [`drafts.${id}`, id])})
      // Published comes after its draft in the list, so it wins when both exist.
      .then((rows) => setPosts(Object.fromEntries(plainIds(rows.sort((a) => (a._id.startsWith('drafts.') ? -1 : 1))).map((r) => [r._id, r]))))
  }, [JSON.stringify(items.map((i) => i.post?._ref ?? i.page?._ref))])

  // Empty search box lists the newest posts, so the usual pick needs no typing.
  useEffect(() => {
    if (!editingKey) return
    const q = postSearch.trim()
    const handle = setTimeout(() => {
      postClient
        .fetch<PostRow[]>(
          q
            ? `*[${PICKABLE_POSTS} && title match $q] | ${NEWEST_FIRST} [0...8]${POST_FIELDS}`
            : `*[${PICKABLE_POSTS}] | ${NEWEST_FIRST} [0...5]${POST_FIELDS}`,
          {q: `${q}*`},
        )
        .then((rows) => setPostResults(plainIds(rows)))
    }, 250)
    return () => clearTimeout(handle)
  }, [postSearch, editingKey, postClient])

  useEffect(() => {
    if (editing?.linkType !== 'page') return
    client
      .fetch<PostRow[]>(`*[_type == "page" && !(_id in path("drafts.**")) && defined(slug.current)] | order(title asc)${POST_FIELDS}`)
      .then(setPageList)
  }, [editing?.linkType, client])

  function patchItems(next: LinkItem[]) {
    onChange(set(next))
  }

  function updateItem(key: string, patchFn: (item: LinkItem) => LinkItem) {
    patchItems(items.map((i) => (i._key === key ? patchFn(i) : i)))
  }

  function select(key: string | null) {
    setEditingKey(key)
    setConfirmDelete(false)
    setPostSearch('')
  }

  // Weak, because a scheduled post has no published version for a normal reference to point at.
  const postRef = (id: string) => ({_type: 'reference' as const, _ref: id, _weak: true})

  // New cards take the first unpinned slot (top-left unless that is pinned; the live grid renders
  // in array order), pre-filled with the newest post (scheduled ones count) and its main image.
  // If the lookup fails, the card is added empty.
  async function addItem() {
    const key = randomKey()
    let latest: PostRow | null = null
    try {
      latest = plainIds(await postClient.fetch<PostRow[]>(`*[${PICKABLE_POSTS}] | ${NEWEST_FIRST} [0...1]${POST_FIELDS}`))[0] ?? null
    } catch {
      // fall through to an empty card
    }
    const item: LinkItem = {
      _key: key,
      _type: 'linkItem',
      linkType: 'post',
      ...(latest ? {post: postRef(latest._id)} : {}),
      ...(latest?.imageRef ? {image: imageFrom(latest.imageRef)} : {}),
    }
    if (latest) setPosts((prev) => ({...prev, [latest!._id]: latest!}))
    patchItems(addCard(items, item))
    select(key)
  }

  function pickPost(key: string, post: PostRow) {
    setPosts((prev) => ({...prev, [post._id]: post}))
    updateItem(key, (i) => ({
      ...i,
      post: postRef(post._id),
      // Only fills a blank card; an image already chosen is never replaced.
      ...(!i.image?.asset && post.imageRef ? {image: imageFrom(post.imageRef, i.image?.alt)} : {}),
    }))
    setPostSearch('')
  }

  async function handleImageUpload(key: string, file: File) {
    setUploading(true)
    try {
      const uploaded = await client.assets.upload('image', file, {filename: file.name})
      setImage(key, uploaded._id)
    } finally {
      setUploading(false)
    }
  }

  function setImage(key: string, assetId: string) {
    updateItem(key, (i) => ({...i, image: imageFrom(assetId, i.image?.alt)}))
  }

  function tileLabel(item: LinkItem): string {
    if (item.label?.trim()) return item.label.trim()
    if (item.linkType === 'external') return item.externalUrl || 'No URL set'
    if (item.linkType === 'page') return (item.page?._ref && posts[item.page._ref]?.title) || 'No page picked'
    return (item.post?._ref && posts[item.post._ref]?.title) || 'No post picked'
  }

  const loose = items.filter((i) => !i.pinned)
  const looseIndex = editing ? loose.findIndex((i) => i._key === editing._key) : -1
  const pinnedCount = items.length - loose.length
  const hiddenCount = items.filter(problem).length
  const editingPost = editing?.post?._ref ? posts[editing.post._ref] : undefined
  const usedPosts = new Set(items.filter((i) => i.linkType === 'post').map((i) => i.post?._ref))

  return (
    <div className="lp-wrap">
      <style>{LAYOUT_CSS}</style>
      <Stack space={3}>
        <Flex gap={3} align="center" wrap="wrap">
          <Button icon={AddIcon} text="Add card" tone="primary" fontSize={1} onClick={addItem} />
          <Text size={1} muted>
            {items.length} card{items.length === 1 ? '' : 's'}
            {pinnedCount > 0 && ` · ${pinnedCount} pinned`}
            {hiddenCount > 0 && ` · ${hiddenCount} not showing yet`}
          </Text>
          <div style={{marginLeft: 'auto'}}>
            <Button as="a" href="/link" target="_blank" rel="noreferrer" icon={LaunchIcon} text="Live page" mode="bleed" fontSize={1} />
          </div>
        </Flex>

        {items.length === 0 ? (
          <Card padding={4} radius={2} border tone="transparent">
            <Text size={1} muted>
              No cards yet -- add one to start.
            </Text>
          </Card>
        ) : (
          <div className="lp-cols">
            <div className="lp-grid">
              {items.map((item, index) => (
                <div
                  key={item._key}
                  className="lp-tile"
                  role="button"
                  tabIndex={0}
                  aria-pressed={editingKey === item._key}
                  aria-label={`Card ${index + 1}${item.pinned ? ', pinned' : ''}: ${tileLabel(item)}`}
                  draggable={!item.pinned}
                  onDragStart={() => setDragKey(item._key)}
                  onDragEnd={() => {
                    setDragKey(null)
                    setOverKey(null)
                  }}
                  onDragOver={(e) => {
                    if (item.pinned) return
                    e.preventDefault()
                    setOverKey(item._key)
                  }}
                  onDrop={() => {
                    if (dragKey) patchItems(moveCard(items, dragKey, item._key))
                    setDragKey(null)
                    setOverKey(null)
                  }}
                  onClick={() => select(item._key === editingKey ? null : item._key)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    select(item._key === editingKey ? null : item._key)
                  }}
                  style={{
                    position: 'relative',
                    aspectRatio: '3 / 4',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    background: 'var(--card-muted-bg-color, rgba(150,150,150,0.12))',
                    opacity: dragKey === item._key ? 0.4 : 1,
                  }}
                  title={item.pinned ? 'Pinned in this spot. Click to edit.' : 'Click to edit, drag to reorder'}
                >
                  {item.image?.asset?._ref && (
                    <img
                      src={urlFor(item.image).width(300).height(400).fit('crop').url()}
                      alt=""
                      draggable={false}
                      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      insetInline: 0,
                      bottom: 0,
                      padding: '16px 6px 6px',
                      background: 'linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.4), transparent)',
                    }}
                  >
                    <Text size={0} style={{color: 'white', fontWeight: 600, lineHeight: 1.2}}>
                      {tileLabel(item)}
                    </Text>
                  </div>
                  <span style={{...badge, left: 4, background: item.pinned ? '#2276fc' : 'rgba(0,0,0,0.6)'}}>
                    {item.pinned && <PinFilledIcon />}
                    {index + 1}
                  </span>
                  {problem(item) && <span style={{...badge, right: 4, background: '#b45309'}}>{problem(item)}</span>}
                  {editingKey === item._key && <div style={{position: 'absolute', inset: 0, border: '3px solid #2276fc', pointerEvents: 'none'}} />}
                  {overKey === item._key && dragKey !== item._key && (
                    <div style={{position: 'absolute', inset: 0, border: '3px dashed #2276fc', pointerEvents: 'none'}} />
                  )}
                </div>
              ))}
            </div>

            <Card className={editing ? 'lp-side' : 'lp-side lp-side-empty'} padding={3} radius={2} border shadow={editing ? 1 : 0}>
              {!editing ? (
                <Stack space={3}>
                  <Text size={1} weight="semibold">
                    Pick a card to edit
                  </Text>
                  <Text size={1} muted>
                    Click any card. Drag cards to reorder them. Pin one to hold it in its spot while new cards flow around it.
                  </Text>
                </Stack>
              ) : (
                <Stack space={4}>
                  <Flex justify="space-between" align="center">
                    <Text size={1} weight="semibold">
                      Card {items.indexOf(editing) + 1}
                    </Text>
                    <Button text="Done" mode="ghost" fontSize={1} padding={2} onClick={() => select(null)} />
                  </Flex>

                  <Flex gap={2} wrap="wrap">
                    <Button
                      icon={editing.pinned ? PinFilledIcon : PinIcon}
                      text={editing.pinned ? 'Pinned (unpin)' : 'Pin here'}
                      mode={editing.pinned ? 'default' : 'ghost'}
                      tone={editing.pinned ? 'primary' : 'default'}
                      fontSize={1}
                      padding={2}
                      aria-pressed={Boolean(editing.pinned)}
                      onClick={() => updateItem(editing._key, (i) => ({...i, pinned: !i.pinned}))}
                    />
                    <Button
                      icon={ArrowLeftIcon}
                      mode="ghost"
                      fontSize={1}
                      padding={2}
                      aria-label="Move earlier"
                      title="Move earlier"
                      disabled={Boolean(editing.pinned) || looseIndex <= 0}
                      onClick={() => patchItems(moveCard(items, editing._key, loose[looseIndex - 1]._key))}
                    />
                    <Button
                      icon={ArrowRightIcon}
                      mode="ghost"
                      fontSize={1}
                      padding={2}
                      aria-label="Move later"
                      title="Move later"
                      disabled={Boolean(editing.pinned) || looseIndex >= loose.length - 1}
                      onClick={() => patchItems(moveCard(items, editing._key, loose[looseIndex + 1]._key))}
                    />
                    <Button
                      text="To front"
                      mode="ghost"
                      fontSize={1}
                      padding={2}
                      disabled={Boolean(editing.pinned) || looseIndex <= 0}
                      onClick={() => patchItems(moveCard(items, editing._key, loose[0]._key))}
                    />
                  </Flex>

                  <Stack space={2}>
                    <Text size={1} weight="semibold">
                      Links to
                    </Text>
                    <Select
                      fontSize={1}
                      value={editing.linkType}
                      onChange={(e) => {
                        const linkType = e.currentTarget.value as LinkItem['linkType']
                        updateItem(editing._key, (i) => ({...i, linkType}))
                      }}
                    >
                      <option value="post">A post on this site</option>
                      <option value="page">A page on this site</option>
                      <option value="external">An external URL</option>
                    </Select>
                    {editing.linkType === 'post' ? (
                      <Stack space={2}>
                        <Text size={1}>{editingPost?.title ?? 'No post picked'}</Text>
                        <TextInput
                          fontSize={1}
                          placeholder="Search posts by title…"
                          value={postSearch}
                          onChange={(e) => setPostSearch(e.currentTarget.value)}
                        />
                        <Text size={0} muted>
                          {postSearch.trim() ? 'Matches' : 'Newest posts'}
                        </Text>
                        <Stack space={1}>
                          {postResults.map((p) => (
                            <Button
                              key={p._id}
                              text={`${usedPosts.has(p._id) ? '✓ ' : ''}${p.title}${p.scheduled ? ` (scheduled ${new Date(p.scheduled).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})})` : ''}`}
                              title={usedPosts.has(p._id) ? 'Already on a card' : p.title}
                              mode="bleed"
                              fontSize={1}
                              padding={2}
                              selected={editing.post?._ref === p._id}
                              justify="flex-start"
                              onClick={() => pickPost(editing._key, p)}
                            />
                          ))}
                        </Stack>
                      </Stack>
                    ) : editing.linkType === 'page' ? (
                      <Stack space={1}>
                        <Text size={1}>{(editing.page?._ref && posts[editing.page._ref]?.title) || 'No page picked'}</Text>
                        {pageList.length === 0 && (
                          <Text size={0} muted>
                            No published pages yet. Publish the page first, then it appears here.
                          </Text>
                        )}
                        {pageList.map((p) => (
                          <Button
                            key={p._id}
                            text={p.title}
                            mode="bleed"
                            fontSize={1}
                            padding={2}
                            selected={editing.page?._ref === p._id}
                            justify="flex-start"
                            onClick={() => {
                              setPosts((prev) => ({...prev, [p._id]: p}))
                              updateItem(editing._key, (i) => ({...i, page: {_type: 'reference', _ref: p._id}}))
                            }}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <TextInput
                        fontSize={1}
                        placeholder="https://…"
                        value={editing.externalUrl ?? ''}
                        onChange={(e) => {
                          const externalUrl = e.currentTarget.value
                          updateItem(editing._key, (i) => (externalUrl ? {...i, externalUrl} : {...i, externalUrl: undefined}))
                        }}
                      />
                    )}
                  </Stack>

                  <Stack space={2}>
                    <Text size={1} weight="semibold">
                      Card text
                    </Text>
                    <TextInput
                      fontSize={1}
                      placeholder={editing.linkType === 'external' ? 'Words on the card (optional)' : 'Blank = the title'}
                      aria-label="Card text"
                      value={editing.label ?? ''}
                      onChange={(e) => {
                        const label = e.currentTarget.value
                        updateItem(editing._key, (i) => (label ? {...i, label} : {...i, label: undefined}))
                      }}
                    />
                  </Stack>

                  <Stack space={2}>
                    <Text size={1} weight="semibold">
                      Image
                    </Text>
                    <Flex gap={2} wrap="wrap">
                      <Button text={uploading ? 'Uploading...' : 'Upload'} mode="ghost" fontSize={1} padding={2} disabled={uploading} onClick={() => fileInputRef.current?.click()} />
                      <Button text="From Media" mode="ghost" fontSize={1} padding={2} onClick={() => setLibraryOpen(true)} />
                      {editing.linkType === 'post' && editingPost?.imageRef && editingPost.imageRef !== editing.image?.asset?._ref && (
                        <Button text="Use post's image" mode="ghost" fontSize={1} padding={2} onClick={() => setImage(editing._key, editingPost.imageRef!)} />
                      )}
                      {editing.image?.asset?._ref && <Button text="Crop" mode="ghost" fontSize={1} padding={2} onClick={() => setCropOpen(true)} />}
                    </Flex>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{display: 'none'}}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(editing._key, file)
                        e.target.value = ''
                      }}
                    />
                    {editing.image?.asset && (
                      <TextInput
                        fontSize={1}
                        placeholder={editing.linkType === 'post' && editingPost ? 'Alt text (blank = post title)' : 'Alt text (optional)'}
                        aria-label="Alternative text"
                        value={editing.image.alt ?? ''}
                        onChange={(e) => {
                          const alt = e.currentTarget.value
                          updateItem(editing._key, (i) => ({...i, image: i.image ? {...i.image, alt} : i.image}))
                        }}
                      />
                    )}
                  </Stack>

                  <Button
                    icon={TrashIcon}
                    text={confirmDelete ? 'Click again to delete' : 'Delete card'}
                    mode={confirmDelete ? 'default' : 'bleed'}
                    tone="critical"
                    fontSize={1}
                    padding={2}
                    onClick={() => {
                      if (!confirmDelete) return setConfirmDelete(true)
                      patchItems(removeCard(items, editing._key))
                      select(null)
                    }}
                  />
                </Stack>
              )}
            </Card>
          </div>
        )}
      </Stack>
      {libraryOpen && editing && (
        <ImageLibraryDialog
          onClose={() => setLibraryOpen(false)}
          onPick={(assetId) => {
            setImage(editing._key, assetId)
            setLibraryOpen(false)
          }}
        />
      )}
      {cropOpen && editing?.image?.asset?._ref && (
        <ImageCropDialog
          assetRef={editing.image.asset._ref}
          crop={editing.image.crop}
          onClose={() => setCropOpen(false)}
          onSave={(crop) => {
            // Hotspot is dropped: the crop rectangle already has the card's shape, so the centre of it is the focus.
            updateItem(editing._key, (i) => {
              const {hotspot: _hotspot, ...rest} = (i.image ?? {}) as Record<string, unknown>
              return {...i, image: {...rest, crop} as LinkItem['image']}
            })
            setCropOpen(false)
          }}
        />
      )}
    </div>
  )
}
