<script setup lang="ts">
import { computed } from 'vue'
import { parseInline } from '@/data/inline'

const props = defineProps<{ text: string }>()
const parts = computed(() => parseInline(props.text))
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <strong v-if="p.type === 'strong'" class="font-semibold text-ink">{{ p.text }}</strong>
    <code v-else-if="p.type === 'code'" class="break-words rounded bg-line/60 px-1 py-0.5 font-mono text-[0.85em]">{{ p.text }}</code>
    <a v-else-if="p.type === 'link'" :href="p.href" target="_blank" rel="noopener" class="break-words text-brand underline underline-offset-2">{{ p.text }}</a>
    <template v-else>{{ p.text }}</template>
  </template>
</template>
