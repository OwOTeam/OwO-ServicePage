<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Video } from '@/data/products'
import { useLocale } from '@/composables/useLocale'
import FilmPlayer from './FilmPlayer.vue'

/**
 * 几部新片左右滑动。滑动交给浏览器自己的横向滚动（手指、触控板、Shift + 滚轮都行），
 * 这里只记住停在哪一部，并在离开时暂停它。
 */
const props = defineProps<{ videos: Video[] }>()
const { t } = useI18n()
const { tr } = useLocale()

const track = ref<HTMLElement>()
const active = ref(0)
let frame = 0

const slides = () => Array.from(track.value?.children ?? []) as HTMLElement[]

function follow() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    const el = track.value
    if (!el) return
    // 最后一部滚不到最左边，所以取离得最近的
    const away = slides().map((s) => Math.abs(s.offsetLeft - el.scrollLeft))
    active.value = away.indexOf(Math.min(...away))
  })
}

function go(index: number, behavior?: ScrollBehavior) {
  const el = track.value
  const slide = slides()[index]
  if (!el || !slide) return
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollTo({ left: slide.offsetLeft, behavior: behavior ?? (calm ? 'instant' : 'smooth') })
}

function byKey(event: KeyboardEvent) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
  const next = active.value + (step ?? 0)
  if (!step || next < 0 || next >= props.videos.length) return
  event.preventDefault()
  go(next)
  ;(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-film]')[next]?.focus()
}

// 滑走的那部不能还在后面出声
watch(active, (now) => {
  slides().forEach((slide, i) => {
    if (i !== now) slide.querySelector('video')?.pause()
  })
})

// 换语言会换掉播放器，位置留在原来那一部
watch(
  () => tr(props.videos[0]!.title),
  () => nextTick(() => go(active.value, 'instant')),
)
onBeforeUnmount(() => cancelAnimationFrame(frame))

/** PT1M29S → 1:29 */
const clock = (iso: string) => {
  const [, m = '0', s = '0'] = /^PT(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso) ?? []
  return `${m}:${s.padStart(2, '0')}`
}
</script>

<template>
  <div role="group" :aria-label="t('product.films.label')">
    <div class="flex items-center gap-2" @keydown="byKey">
      <div class="flex min-w-0 flex-1 gap-1">
        <button
          v-for="(v, i) in videos"
          :key="v.src.zh"
          type="button"
          data-film
          class="pick"
          :class="{ 'pick-on': i === active }"
          :aria-current="i === active ? 'true' : undefined"
          @click="go(i)"
        >
          <span class="block">{{ tr(v.label ?? v.title) }}</span>
          <span class="block font-mono text-xs font-normal text-muted">{{
            clock(tr(v.duration))
          }}</span>
        </button>
      </div>
      <button
        type="button"
        class="arrow"
        :disabled="active === 0"
        :aria-label="t('product.films.prev')"
        @click="go(active - 1)"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-5 w-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
      <button
        type="button"
        class="arrow"
        :disabled="active === videos.length - 1"
        :aria-label="t('product.films.next')"
        @click="go(active + 1)"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-5 w-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>

    <ul ref="track" class="track mt-4" @scroll.passive="follow">
      <li
        v-for="(v, i) in videos"
        :key="v.src.zh"
        class="slide"
        :class="{ 'slide-aside': i !== active }"
        @click="i !== active && go(i)"
      >
        <div :inert="i !== active || undefined">
          <div class="card overflow-hidden"><FilmPlayer :video="v" /></div>
          <h3 class="mt-4 text-lg font-semibold">{{ tr(v.title) }}</h3>
          <p class="mt-1 text-sm text-muted">{{ tr(v.desc) }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* 每部占不满一行，右边露出下一部，看得出还能滑 */
.track {
  --slide: min(88%, 54rem);
  position: relative;
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.track::-webkit-scrollbar {
  display: none;
}
.slide {
  flex: 0 0 var(--slide);
  min-width: 0;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  transition: opacity 0.25s ease;
}
.slide-aside {
  opacity: 0.45;
  cursor: pointer;
}
.arrow {
  display: none; /* 手机上用手指滑，或点上面的名字 */
  flex: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
}
.arrow:hover:not(:disabled) {
  border-color: var(--brand);
}
.arrow:disabled {
  opacity: 0.4;
}
.pick {
  flex: 1 1 0;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.35;
  color: var(--muted);
  white-space: nowrap;
}
.pick:hover {
  color: var(--ink);
}
.pick-on {
  background: color-mix(in srgb, var(--ink) 8%, transparent);
  color: var(--ink);
  font-weight: 600;
}
@media (min-width: 640px) {
  .arrow {
    display: grid;
  }
  .pick {
    flex: none;
    padding-inline: 1.25rem;
  }
}
</style>
