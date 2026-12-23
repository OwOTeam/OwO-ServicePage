<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Product, Release } from '@/data/products'
import InlineText from '@/components/ui/InlineText.vue'

defineProps<{ product: Product }>()
const { t } = useI18n()

/** 更新日志按发布时的原文显示；标出语言，供读屏软件选择发音 */
const langOf = (r: Release) => (/[\u4e00-\u9fff]/.test(JSON.stringify([r.summary, r.sections])) ? 'zh-CN' : 'en')
</script>

<template>
  <section class="container-x py-12">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="h-section">{{ t('product.changelog.title') }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t('product.changelog.source') }}</p>
      </div>
      <a :href="`https://github.com/${product.repo}/releases`" target="_blank" rel="noopener" class="text-sm font-semibold text-brand">
        {{ t('product.changelog.all') }} →
      </a>
    </div>
    <div class="mt-6 space-y-3">
      <details v-for="(r, i) in product.releases" :key="r.tag" class="card group overflow-hidden" :open="i === 0">
        <summary class="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 p-5 [&::-webkit-details-marker]:hidden">
          <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-muted transition group-open:rotate-90" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          <span class="font-mono font-semibold">{{ r.tag }}</span>
          <span v-if="i === 0" class="chip">{{ t('product.changelog.latest') }}</span>
          <time class="font-mono text-sm text-muted" :datetime="r.date">{{ r.date }}</time>
        </summary>
        <div class="border-t border-line px-5 pb-5 pt-4 text-sm text-muted" :lang="langOf(r)">
          <p v-if="r.summary" class="mb-4 text-ink"><InlineText :text="r.summary" /></p>
          <div v-for="(s, n) in r.sections" :key="n" class="mt-4 first:mt-0">
            <h3 class="font-semibold text-ink">{{ s.kind === 'other' ? s.title : t(`product.changelog.${s.kind}`) }}</h3>
            <ul class="mt-2 list-disc space-y-1.5 pl-5">
              <li v-for="(item, k) in s.items" :key="k"><InlineText :text="item" /></li>
              <li v-if="s.more" class="list-none">
                <a :href="r.url" target="_blank" rel="noopener" class="font-semibold text-brand">{{ t('product.changelog.more', { n: s.more }) }}</a>
              </li>
            </ul>
          </div>
          <p v-if="!r.sections.length && !r.summary">
            <a :href="r.url" target="_blank" rel="noopener" class="font-semibold text-brand">{{ t('product.changelog.view') }}</a>
          </p>
        </div>
      </details>
    </div>
  </section>
</template>
