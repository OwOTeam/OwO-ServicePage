<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/products'
import { useStars } from '@/composables/useGithubCounts'

const props = defineProps<{ product: Product }>()
const { t } = useI18n()
const stars = useStars(() => props.product)
</script>

<template>
  <span v-if="stars !== undefined" class="chip" :title="t('product.stars', { n: stars })">
    <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" />
    </svg>
    <span class="font-mono" aria-hidden="true">{{ stars.toLocaleString('en-US') }}</span>
    <span class="sr-only">{{ t('product.stars', { n: stars }) }}</span>
  </span>
</template>
