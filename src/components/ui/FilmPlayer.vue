<script setup lang="ts">
import { computed } from 'vue'
import type { Video } from '@/data/products'
import { useLocale } from '@/composables/useLocale'

/** 一部演示视频：点击后才加载；切换语言时用 key 重建播放器，换成对应语言的文件。 */
const props = defineProps<{ video: Video }>()
const { tr, locale } = useLocale()

const captionLabels = { zh: '中文', en: 'English' } as const
const oneVoice = computed(() => props.video.src.zh === props.video.src.en)

// 每种语言各有配音时，只给当前语言的字幕；两种语言共用一个文件时，有的字幕都给
const captions = computed(() => {
  const langs = oneVoice.value ? (['zh', 'en'] as const) : [locale.value]
  return langs.flatMap((lang) => {
    const src = props.video.captions?.[lang]
    return src ? [{ lang, src }] : []
  })
})

// 只有中文配音的视频，画面里已有中文字幕；英文访客播放时自动打开英文字幕
function showCaptions(event: Event) {
  if (!oneVoice.value || locale.value !== 'en') return
  const track = Array.from((event.target as HTMLVideoElement).textTracks).find(
    (t) => t.language === 'en',
  )
  if (track) track.mode = 'showing'
}
</script>

<template>
  <video
    :key="tr(video.src)"
    class="block aspect-video w-full bg-black"
    controls
    playsinline
    preload="none"
    :poster="tr(video.poster)"
    :aria-label="tr(video.title)"
    @loadedmetadata="showCaptions"
  >
    <source :src="tr(video.src)" type="video/mp4" />
    <track
      v-for="c in captions"
      :key="c.src"
      kind="subtitles"
      :srclang="c.lang"
      :label="captionLabels[c.lang]"
      :src="c.src"
    />
    <a :href="tr(video.src)">{{ tr(video.title) }}</a>
  </video>
</template>
