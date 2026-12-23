<script setup>
// Article body editor. Produces the small set of HTML the server allows:
// paragraphs, H2/H3, bold/italic/underline, links, lists, quotes, rules and images.
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'

const model = defineModel({ type: String, default: '' })
const { upload, notify } = useAdmin()
const file = ref(null)
const uploading = ref(false)

const editor = useEditor({
  content: model.value,
  extensions: [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      code: false,
      codeBlock: false,
      strike: false,
      link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { target: null, rel: null, class: null } },
    }),
    Image.configure({ inline: false }),
  ],
  editorProps: { attributes: { class: 'rt__doc prose', 'aria-label': 'Article text' } },
  onUpdate: ({ editor }) => { model.value = editor.isEmpty ? '' : editor.getHTML().replace(/(<p><\/p>)+$/, '') },
})

watch(model, (v) => {
  const ed = editor.value
  if (ed && v !== ed.getHTML() && !(v === '' && ed.isEmpty)) ed.commands.setContent(v || '', { emitUpdate: false })
})
onBeforeUnmount(() => editor.value?.destroy())

const chain = () => editor.value.chain().focus()
const is = (name, attrs) => editor.value?.isActive(name, attrs)

function setLink() {
  const prev = editor.value.getAttributes('link').href || ''
  const url = window.prompt('Link address (leave empty to remove the link)', prev || 'https://')
  if (url === null) return
  if (!url.trim() || url.trim() === 'https://') return chain().extendMarkRange('link').unsetLink().run()
  chain().extendMarkRange('link').setLink({ href: url.trim() }).run()
}

async function addImage(f) {
  if (!f) return
  uploading.value = true
  try {
    const src = await upload(f, 'insights')
    const alt = window.prompt('Describe the image in a few words (helps screen readers and Google)', '') || ''
    chain().setImage({ src, alt }).run()
  } catch (e) { notify(e.message, 'error') } finally {
    uploading.value = false
    file.value.value = ''
  }
}

const tools = computed(() => [
  { label: 'Paragraph', text: '¶', act: () => chain().setParagraph().run(), on: is('paragraph') },
  { label: 'Heading', text: 'H2', act: () => chain().toggleHeading({ level: 2 }).run(), on: is('heading', { level: 2 }) },
  { label: 'Sub-heading', text: 'H3', act: () => chain().toggleHeading({ level: 3 }).run(), on: is('heading', { level: 3 }) },
  'sep',
  { label: 'Bold', text: 'B', cls: 'b', act: () => chain().toggleBold().run(), on: is('bold') },
  { label: 'Italic', text: 'I', cls: 'i', act: () => chain().toggleItalic().run(), on: is('italic') },
  { label: 'Underline', text: 'U', cls: 'u', act: () => chain().toggleUnderline().run(), on: is('underline') },
  { label: 'Link', icon: 'link', act: setLink, on: is('link') },
  'sep',
  { label: 'Bulleted list', text: '•', act: () => chain().toggleBulletList().run(), on: is('bulletList') },
  { label: 'Numbered list', text: '1.', act: () => chain().toggleOrderedList().run(), on: is('orderedList') },
  { label: 'Quote', text: '“', cls: 'q', act: () => chain().toggleBlockquote().run(), on: is('blockquote') },
  { label: 'Divider', text: '—', act: () => chain().setHorizontalRule().run() },
  { label: 'Image', icon: 'image', act: () => file.value.click() },
  'sep',
  { label: 'Undo', text: '↶', act: () => chain().undo().run() },
  { label: 'Redo', text: '↷', act: () => chain().redo().run() },
])
</script>

<template>
  <div class="rt">
    <div v-if="editor" class="rt__bar" role="toolbar" aria-label="Formatting">
      <template v-for="(t, i) in tools" :key="i">
        <span v-if="t === 'sep'" class="rt__sep" />
        <button v-else type="button" class="rt__btn" :class="[t.cls, { 'is-on': t.on }]" :title="t.label" :aria-label="t.label" :aria-pressed="t.on ? 'true' : undefined" @mousedown.prevent @click="t.act">
          <Icon v-if="t.icon" :name="t.icon" /><template v-else>{{ t.text }}</template>
        </button>
      </template>
      <span v-if="uploading" class="rt__up">Uploading image…</span>
      <input ref="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="addImage($event.target.files[0])" />
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>

<style scoped>
.rt { border: 1px solid var(--line); border-radius: 12px; background: #fff; }
.rt:focus-within { border-color: var(--green); box-shadow: 0 0 0 3px rgba(31, 157, 120, 0.16); }
.rt__bar { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 6px; border-bottom: 1px solid var(--line); background: rgba(255, 255, 255, 0.96); border-radius: 12px 12px 0 0; }
.rt__btn { min-width: 34px; height: 34px; padding: 0 8px; border-radius: 8px; font-size: 14px; font-weight: 600; color: var(--ink-2); display: grid; place-items: center; }
.rt__btn svg { width: 17px; height: 17px; }
.rt__btn:hover { background: var(--ivory); }
.rt__btn.is-on { background: var(--night); color: #fff; }
.rt__btn.i { font-style: italic; font-family: var(--f-serif); font-size: 18px; font-weight: 400; }
.rt__btn.u { text-decoration: underline; }
.rt__btn.q { font-family: var(--f-serif); font-size: 24px; font-weight: 400; padding-top: 8px; }
.rt__sep { width: 1px; height: 20px; background: var(--line); margin: 0 4px; }
.rt__up { font-size: 13px; color: var(--green); margin-left: 8px; }
.rt :deep(.rt__doc) { min-height: 420px; padding: 22px 26px; outline: none; font-size: 17px; max-width: none; }
.rt :deep(.rt__doc img) { border-radius: 10px; margin: 1.4em 0; }
.rt :deep(.rt__doc img.ProseMirror-selectednode) { outline: 3px solid var(--green); }
.rt :deep(.rt__doc a) { color: var(--green); text-decoration: underline; }
</style>
