<template>
  <section
    class="ds-carousel"
    aria-roledescription="carousel"
    :aria-label="label || undefined"
  >
    <!-- 마우스·포커스로 멈추는 것은 슬라이드 영역뿐이다. 컨트롤을 눌렀을 때 재생이 막히지 않게 한다 -->
    <div
      class="ds-carousel-viewport"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
      @focusin="focused = true"
      @focusout="focused = false"
    >
      <ul
        class="ds-carousel-track"
        :style="{ transform: `translateX(-${index * 100}%)` }"
        :aria-live="running ? 'off' : 'polite'"
      >
        <li
          v-for="(item, i) in items"
          :key="i"
          class="ds-carousel-slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${i + 1} / ${items.length}`"
          :aria-hidden="i === index ? undefined : 'true'"
          :inert="i === index ? undefined : INERT"
        >
          <slot :item="item" :index="i" />
        </li>
      </ul>
    </div>

    <div v-if="items.length > 1" class="ds-carousel-controls">
      <button type="button" class="ds-carousel-btn" :aria-label="prevLabel" @click="go(-1)">
        <span class="ds-carousel-arrow is-prev" aria-hidden="true"></span>
      </button>
      <span class="ds-carousel-page">{{ index + 1 }}/{{ items.length }}</span>
      <button type="button" class="ds-carousel-btn" :aria-label="nextLabel" @click="go(1)">
        <span class="ds-carousel-arrow is-next" aria-hidden="true"></span>
      </button>
      <button
        type="button"
        class="ds-carousel-btn"
        :aria-label="playing ? pauseLabel : playLabel"
        @click="playing = !playing"
      >
        <span class="ds-carousel-toggle-icon" :class="playing ? 'is-pause' : 'is-play'" aria-hidden="true"></span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts" generic="T">
import { computed, ref, watch, watchEffect, type PropType } from 'vue';

const props = defineProps({
  items: { type: Array as PropType<T[]>, default: () => [] },
  // 처음에 자동으로 넘길지 (마운트할 때 한 번만 읽는다). 사용자가 움직임을 줄이도록 설정했으면 멈춰 둔다
  autoplay: { type: Boolean, default: true },
  // 한 장을 보여 주는 시간(ms)
  interval: { type: Number, default: 4000 },
  // 컨트롤의 읽는 이름. 다른 언어로 쓸 때 props로 바꾼다
  label: { type: String, default: '' },
  playLabel: { type: String, default: '재생' },
  pauseLabel: { type: String, default: '정지' },
  prevLabel: { type: String, default: '이전' },
  nextLabel: { type: String, default: '다음' },
});
const emit = defineEmits<{ change: [index: number] }>();

// Vue 타입은 inert를 boolean으로 받지만, 전환 전과 같은 값(inert="")을 그대로 넘긴다
const INERT = '' as unknown as boolean;

const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const index = ref(0);
const playing = ref(props.autoplay && !reduceMotion);
const hovered = ref(false);
const focused = ref(false);

// 슬라이드에 마우스를 올리거나 포커스가 있는 동안에는 넘기지 않는다
const running = computed(() => playing.value && props.items.length > 1 && !hovered.value && !focused.value);

watchEffect((onCleanup) => {
  if (!running.value) return;
  const timer = setInterval(() => {
    index.value = (index.value + 1) % props.items.length;
  }, props.interval);
  onCleanup(() => clearInterval(timer));
});

// 직접 넘기기. 끝에서는 반대쪽으로 이어진다
function go(step: number) {
  const count = props.items.length;
  index.value = (index.value + step + count) % count;
}

// 항목이 줄어서 현재 위치가 범위를 벗어나면 처음으로
watch(() => props.items.length, (count) => {
  if (index.value >= count) index.value = 0;
});

watch(index, (value) => emit('change', value));
</script>

<style>
.ds-carousel { position: relative; font-family: var(--ds-font-family); }
.ds-carousel-viewport { overflow: hidden; }
.ds-carousel-track { display: flex; margin: 0; padding: 0; list-style: none; transition: transform 0.4s ease; }
.ds-carousel-slide { flex: none; width: 100%; }

.ds-carousel-controls {
  position: absolute;
  right: var(--ds-space-3);
  bottom: var(--ds-space-3);
  display: flex;
  align-items: center;
  gap: var(--ds-space-1);
  padding: var(--ds-space-1) var(--ds-space-2);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-12);
  color: var(--ds-text-inverse);
  background: var(--ds-overlay);
}

.ds-carousel-page { min-width: 3ch; text-align: center; }
.ds-carousel-btn { display: inline-flex; align-items: center; padding: var(--ds-space-1); border: 0; background: none; cursor: pointer; }
.ds-carousel-btn:focus-visible { outline: none; border-radius: var(--ds-radius-4); box-shadow: var(--ds-focus-ring); }

/* 이전·다음 화살표 */
.ds-carousel-arrow { display: block; width: 6px; height: 6px; border-top: 1.5px solid var(--ds-text-inverse); border-left: 1.5px solid var(--ds-text-inverse); }
.ds-carousel-arrow.is-prev { transform: rotate(-45deg); }
.ds-carousel-arrow.is-next { transform: rotate(135deg); }

/* 재생(삼각형) / 정지(두 줄) */
.ds-carousel-toggle-icon { display: block; width: 10px; height: 10px; }
.ds-carousel-toggle-icon.is-play { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 9px solid var(--ds-text-inverse); }
.ds-carousel-toggle-icon.is-pause { border-right: 3px solid var(--ds-text-inverse); border-left: 3px solid var(--ds-text-inverse); }

@media (prefers-reduced-motion: reduce) {
  .ds-carousel-track { transition: none; }
}
</style>
