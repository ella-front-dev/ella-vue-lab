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
        ref="track"
        class="ds-carousel-track"
        :class="{ 'is-animated': animated }"
        :style="{ transform: `translateX(-${pos * 100}%)` }"
        :aria-live="running ? 'off' : 'polite'"
        @transitionend="onTransitionEnd"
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
        <!-- 마지막 다음에 첫 장을 한 번 더 둔다. 끝에서 처음으로 갈 때 되감지 않고 이어서 넘어가 보이게 하는 용도라 읽지 않는다 -->
        <li v-if="items.length > 1" class="ds-carousel-clone" aria-hidden="true" :inert="INERT">
          <slot :item="items[0]" :index="0" />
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
import { computed, nextTick, ref, watch, watchEffect, type PropType } from 'vue';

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
// 트랙 위치. 0~items.length-1은 각 장, items.length는 맨 뒤에 붙인 첫 장 복제본
const pos = ref(0);
const animated = ref(true);
const track = ref<HTMLElement>();
let moveCall = 0;
const playing = ref(props.autoplay && !reduceMotion);
const hovered = ref(false);
const focused = ref(false);

// 슬라이드에 마우스를 올리거나 포커스가 있는 동안에는 넘기지 않는다
const running = computed(() => playing.value && props.items.length > 1 && !hovered.value && !focused.value);

watchEffect((onCleanup) => {
  if (!running.value) return;
  const timer = setInterval(() => {
    void go(1);
  }, props.interval);
  onCleanup(() => clearInterval(timer));
});

// 전환 효과 없이 위치만 옮긴다. 다음 변경이 다시 움직이도록 리플로를 한 번 일으킨 뒤 전환을 켠다
async function jump(to: number) {
  animated.value = false;
  pos.value = to;
  await nextTick();
  void track.value?.offsetWidth;
  animated.value = true;
}

// 한 장씩 넘긴다. 끝에서는 반대쪽으로 이어지는데, 복제본을 거쳐 같은 방향으로 움직여 보이게 한다
async function go(step: number) {
  const count = props.items.length;
  if (count < 2) return;
  const wrapBack = step < 0 && index.value === 0 && !reduceMotion;
  // 쪽 번호·change 이벤트는 바로 바꾸고, 트랙 위치만 아래에서 맞춘다
  index.value = (index.value + step + count) % count;
  // 빠르게 연달아 넘기면 앞선 호출이 기다리는 사이 다음 호출이 시작된다. 마지막 호출만 위치를 정한다
  const call = ++moveCall;
  // 복제본에 멈춰 있으면(전환 끝 이벤트를 못 받은 경우) 먼저 진짜 첫 장으로
  if (pos.value >= count) await jump(0);
  if (call !== moveCall) return;
  // 첫 장에서 이전: 복제본 위치로 전환 없이 옮긴 뒤 마지막 장으로 움직인다
  if (wrapBack) await jump(count);
  if (call !== moveCall) return;
  pos.value = step > 0 && index.value === 0 && !reduceMotion ? count : index.value;
}

// 복제본까지 움직였으면 진짜 첫 장으로 바꿔치기한다
function onTransitionEnd(event: TransitionEvent) {
  if (event.target === event.currentTarget && pos.value >= props.items.length) void jump(0);
}

// 항목이 줄어서 현재 위치가 범위를 벗어나면 처음으로
watch(() => props.items.length, (count) => {
  if (index.value >= count) index.value = 0;
  void jump(index.value);
});

watch(index, (value) => emit('change', value));
</script>

<style>
.ds-carousel { position: relative; font-family: var(--ds-font-family); }
.ds-carousel-viewport { overflow: hidden; }
.ds-carousel-track { display: flex; margin: 0; padding: 0; list-style: none; }
.ds-carousel-track.is-animated { transition: transform 0.4s ease; }
.ds-carousel-slide,
.ds-carousel-clone { flex: none; width: 100%; }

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
  .ds-carousel-track,
  .ds-carousel-track.is-animated { transition: none; }
}
</style>
