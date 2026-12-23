<script setup>
// Image picker: drop or choose a file, it is resized to WebP on the server and the path stored.
const model = defineModel({ type: String, default: '' })
const props = defineProps({
  kind: { type: String, default: 'insights' },
  label: { type: String, default: 'Image' },
  hint: { type: String, default: '' },
  ratio: { type: String, default: '16 / 10' },
})
const { upload, notify } = useAdmin()
const input = ref(null)
const busy = ref(false)
const over = ref(false)

async function send(file) {
  if (!file) return
  if (!/^image\//.test(file.type)) return notify('Please choose a JPG, PNG or WebP image.', 'error')
  busy.value = true
  try {
    model.value = await upload(file, props.kind)
  } catch (e) { notify(e.message, 'error') } finally {
    busy.value = false
    if (input.value) input.value.value = ''
  }
}
const drop = (e) => { over.value = false; send(e.dataTransfer?.files?.[0]) }
</script>

<template>
  <div class="af">
    <span>{{ label }}</span>
    <div
      class="img" :class="{ 'is-over': over, 'has-img': model }" :style="{ aspectRatio: ratio }"
      @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="drop"
    >
      <img v-if="model" :src="asset(model)" alt="" />
      <div v-if="busy" class="img__busy"><i /> Uploading…</div>
      <div v-else class="img__ctl">
        <button type="button" class="ab ab--sm" @click="input.click()"><Icon name="upload" />{{ model ? 'Replace' : 'Upload image' }}</button>
        <button v-if="model" type="button" class="ab ab--sm ab--danger" @click="model = ''"><Icon name="trash" />Remove</button>
        <small v-if="!model">or drop a file here</small>
      </div>
      <input ref="input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="send($event.target.files[0])" />
    </div>
    <small v-if="hint">{{ hint }}</small>
  </div>
</template>

<style scoped>
.img { position: relative; border-radius: 12px; overflow: hidden; border: 1.5px dashed rgba(11, 20, 17, 0.2); background: #fff; display: grid; place-items: center; transition: border-color 0.2s, background 0.2s; }
.img.has-img { border-style: solid; border-color: var(--line); }
.img.is-over { border-color: var(--green); background: rgba(31, 157, 120, 0.06); }
.img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.img__ctl { position: relative; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; padding: 12px; }
.img__ctl small { width: 100%; text-align: center; color: var(--muted); font-size: 12.5px; }
.has-img .img__ctl { position: absolute; inset: auto 0 0 0; justify-content: flex-end; background: linear-gradient(transparent, rgba(0, 0, 0, 0.45)); opacity: 0; transition: opacity 0.2s; }
.img:hover .img__ctl, .img:focus-within .img__ctl { opacity: 1; }
.img__busy { position: relative; display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 99px; background: rgba(255, 255, 255, 0.92); font-size: 13px; }
.img__busy i { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--green); border-right-color: transparent; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (hover: none) { .has-img .img__ctl { opacity: 1; } }
</style>
