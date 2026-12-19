import {useRef, useState} from 'react'
import {set, useFormValue} from 'sanity'
import type {ArrayOfObjectsInputProps} from 'sanity'
import {Button, Card, Flex, Select, Stack, Text, TextInput} from '@sanity/ui'
import {TrashIcon} from '@sanity/icons/Trash'
import {urlFor} from '../lib/image'

type Rect = {x: number; y: number; w: number; h: number}
type Area = Partial<Rect> & {_key: string; _type: 'imageArea'; linkType?: 'heading' | 'url'; headingKey?: string; url?: string}
type Drag = {mode: 'draw' | 'move' | 'resize'; key: string; sx: number; sy: number; orig: Rect}

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi)
const round = (n: number) => Math.round(n * 10) / 10
const MIN = 2 // smallest box, in % of the image

// Draw clickable boxes on an image: drag on the picture to draw one, drag a box to move it, drag its
// bottom-right square to resize. Each box then gets a destination (a heading in this same post/page,
// or a web address) in the panel underneath. Coordinates are saved as % of the image.
export function ImageAreasInput(props: ArrayOfObjectsInputProps) {
  const {value, onChange, path, readOnly} = props
  const areas = (value ?? []) as Area[]
  const image = useFormValue(path.slice(0, -1)) as {asset?: {_ref?: string}} | undefined
  const body = useFormValue(['body']) as {_type?: string; _key?: string; style?: string; children?: {text?: string}[]}[] | undefined
  const headings = (body ?? [])
    .filter((b) => b?._type === 'block' && b.style === 'h2')
    .map((b) => ({key: b._key ?? '', text: (b.children ?? []).map((c) => c.text ?? '').join('').trim()}))
    .filter((h) => h.key && h.text)

  const boxRef = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [live, setLive] = useState<{key: string; rect: Rect} | null>(null)

  const assetRef = image?.asset?._ref
  if (!assetRef) {
    return (
      <Card padding={3} radius={2} border tone="transparent">
        <Text size={1} muted>
          Add the image first, then you can draw clickable areas on it.
        </Text>
      </Card>
    )
  }

  const point = (e: React.PointerEvent) => {
    const r = boxRef.current!.getBoundingClientRect()
    return {x: clamp(((e.clientX - r.left) / r.width) * 100, 0, 100), y: clamp(((e.clientY - r.top) / r.height) * 100, 0, 100)}
  }
  const rectOf = (a: Area): Rect => ({x: a.x ?? 0, y: a.y ?? 0, w: a.w ?? 10, h: a.h ?? 10})
  const patch = (key: string, fn: (a: Area) => Area) => onChange(set(areas.map((a) => (a._key === key ? fn(a) : a))))

  function start(e: React.PointerEvent, mode: Drag['mode'], key: string, orig: Rect) {
    if (readOnly) return
    e.stopPropagation()
    boxRef.current!.setPointerCapture(e.pointerId)
    const p = point(e)
    drag.current = {mode, key, sx: p.x, sy: p.y, orig}
    if (mode !== 'draw') setSelected(key)
  }

  function move(e: React.PointerEvent) {
    const d = drag.current
    if (!d) return
    const p = point(e)
    const dx = p.x - d.sx
    const dy = p.y - d.sy
    if (d.mode === 'draw') {
      setLive({key: d.key, rect: {x: Math.min(p.x, d.sx), y: Math.min(p.y, d.sy), w: Math.abs(dx), h: Math.abs(dy)}})
    } else if (d.mode === 'move') {
      setLive({key: d.key, rect: {...d.orig, x: clamp(d.orig.x + dx, 0, 100 - d.orig.w), y: clamp(d.orig.y + dy, 0, 100 - d.orig.h)}})
    } else {
      setLive({key: d.key, rect: {...d.orig, w: clamp(d.orig.w + dx, MIN, 100 - d.orig.x), h: clamp(d.orig.h + dy, MIN, 100 - d.orig.y)}})
    }
  }

  function end() {
    const d = drag.current
    drag.current = null
    const l = live
    setLive(null)
    if (!d || !l) return
    const rect = {x: round(l.rect.x), y: round(l.rect.y), w: round(l.rect.w), h: round(l.rect.h)}
    if (d.mode === 'draw') {
      if (rect.w < MIN || rect.h < MIN) return
      // A new box starts on the next heading that has no box yet, so six boxes in order map to six sections.
      const used = new Set(areas.map((a) => a.headingKey))
      const next = headings.find((h) => !used.has(h.key))
      const area: Area = {_key: d.key, _type: 'imageArea', linkType: 'heading', ...(next ? {headingKey: next.key} : {}), ...rect}
      onChange(set([...areas, area]))
      setSelected(d.key)
    } else {
      patch(d.key, (a) => ({...a, ...rect}))
    }
  }

  const shown = areas.map((a) => (live?.key === a._key ? {...a, ...live.rect} : a))
  const drawing = live && !areas.some((a) => a._key === live.key) ? live.rect : null
  const sel = areas.find((a) => a._key === selected) ?? null

  return (
    <Stack space={3}>
      <Text size={1} muted>
        Drag on the picture to draw a box. Drag a box to move it, or its corner square to resize it.
      </Text>
      <div
        ref={boxRef}
        onPointerDown={(e) => start(e, 'draw', Math.random().toString(36).slice(2, 10), {...point(e), w: 0, h: 0})}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        style={{position: 'relative', userSelect: 'none', touchAction: 'none', cursor: readOnly ? 'default' : 'crosshair', lineHeight: 0}}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Studio, not the public site */}
        <img
          src={urlFor({_type: 'image', asset: {_type: 'reference', _ref: assetRef}}).width(900).url()}
          alt=""
          draggable={false}
          style={{width: '100%', height: 'auto', display: 'block', pointerEvents: 'none'}}
        />
        {shown.map((a, i) => {
          const r = rectOf(a)
          const on = a._key === selected
          return (
            <div
              key={a._key}
              onPointerDown={(e) => start(e, 'move', a._key, rectOf(areas.find((x) => x._key === a._key) ?? a))}
              style={{
                position: 'absolute',
                left: `${r.x}%`,
                top: `${r.y}%`,
                width: `${r.w}%`,
                height: `${r.h}%`,
                border: `2px solid ${on ? '#fff' : '#2276fc'}`,
                boxShadow: on ? '0 0 0 2px #2276fc' : 'none',
                background: 'rgba(34,118,252,0.2)',
                cursor: 'move',
                boxSizing: 'border-box',
              }}
            >
              <span style={{position: 'absolute', left: 2, top: 2, background: '#2276fc', color: '#fff', font: '700 11px/14px sans-serif', padding: '0 5px', borderRadius: 8}}>{i + 1}</span>
              <span
                onPointerDown={(e) => start(e, 'resize', a._key, rectOf(areas.find((x) => x._key === a._key) ?? a))}
                style={{position: 'absolute', right: -1, bottom: -1, width: 16, height: 16, background: '#2276fc', cursor: 'nwse-resize'}}
              />
            </div>
          )
        })}
        {drawing && (
          <div style={{position: 'absolute', left: `${drawing.x}%`, top: `${drawing.y}%`, width: `${drawing.w}%`, height: `${drawing.h}%`, border: '2px dashed #fff', background: 'rgba(34,118,252,0.2)'}} />
        )}
      </div>

      {sel ? (
        <Card padding={3} radius={2} border tone="transparent">
          <Stack space={3}>
            <Text size={1} weight="semibold">
              Box {areas.indexOf(sel) + 1} goes to
            </Text>
            <Select
              fontSize={1}
              value={sel.linkType ?? 'heading'}
              onChange={(e) => patch(sel._key, (a) => ({...a, linkType: e.currentTarget.value as Area['linkType']}))}
            >
              <option value="heading">A section in this {headings.length ? 'text' : 'text (no Heading 2s yet)'}</option>
              <option value="url">A web address</option>
            </Select>
            {(sel.linkType ?? 'heading') === 'heading' ? (
              <Select fontSize={1} value={sel.headingKey ?? ''} onChange={(e) => patch(sel._key, (a) => ({...a, headingKey: e.currentTarget.value || undefined}))}>
                <option value="">Pick a section…</option>
                {headings.map((h) => (
                  <option key={h.key} value={h.key}>
                    {h.text}
                  </option>
                ))}
              </Select>
            ) : (
              <TextInput
                fontSize={1}
                placeholder="https://…"
                value={sel.url ?? ''}
                onChange={(e) => {
                  const url = e.currentTarget.value
                  patch(sel._key, (a) => ({...a, url: url || undefined}))
                }}
              />
            )}
            <Flex justify="space-between">
              <Button text="Done" mode="ghost" fontSize={1} padding={2} onClick={() => setSelected(null)} />
              <Button
                icon={TrashIcon}
                text="Delete box"
                mode="bleed"
                tone="critical"
                fontSize={1}
                padding={2}
                onClick={() => {
                  onChange(set(areas.filter((a) => a._key !== sel._key)))
                  setSelected(null)
                }}
              />
            </Flex>
          </Stack>
        </Card>
      ) : (
        areas.length > 0 && (
          <Text size={1} muted>
            Click a box to choose where it goes.
          </Text>
        )
      )}
    </Stack>
  )
}
