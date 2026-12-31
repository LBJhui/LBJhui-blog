<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const visible = ref(false)
const THRESHOLD = 480

function handleScroll() {
  visible.value = window.scrollY > THRESHOLD
}

function backToTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) {
    window.scrollTo(0, 0)
    return
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
  // 兜底：部分浏览器/无头环境会忽略 smooth，900ms 后还没到顶就直接跳
  window.setTimeout(() => {
    if (window.scrollY > 4) window.scrollTo(0, 0)
  }, 900)
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <Transition name="vp-back-to-top">
    <button v-show="visible" class="vp-back-to-top" type="button" aria-label="回到顶部" title="回到顶部" @click="backToTop">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.vp-back-to-top {
  position: fixed;
  right: 24px;
  bottom: 96px;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 50%;
  background-color: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  transition:
    color 0.25s,
    border-color 0.25s,
    background-color 0.25s,
    opacity 0.25s,
    transform 0.25s;
}

.vp-back-to-top:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg);
  transform: translateY(-2px);
}

.vp-back-to-top:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.vp-back-to-top-enter-active,
.vp-back-to-top-leave-active {
  transition: opacity 0.25s, transform 0.25s;
}

.vp-back-to-top-enter-from,
.vp-back-to-top-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 767px) {
  .vp-back-to-top {
    right: 16px;
    bottom: 80px;
    width: 36px;
    height: 36px;
  }
}
</style>
