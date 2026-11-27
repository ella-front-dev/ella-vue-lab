<template>
  <div class="footer-inner">
    <div class="cont-block-inner">
      <ul class="footer-links">
        <li v-for="link in FOOTER_LINKS" :key="link.key">
          <button type="button" class="footer-link" @click="goTarget(router, link.target)">{{ link.label }}</button>
        </li>
      </ul>
      <p class="copyright">© {{ year }} {{ appTitle }}</p>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { goTarget } from '@/composable/utils/biz-home/targets.js';
import { FOOTER_LINKS } from '@/composable/utils/biz-gnb.js';

const appTitle = import.meta.env.VITE_APP_TITLE;
const year = new Date().getFullYear();
const router = useRouter();
</script>
