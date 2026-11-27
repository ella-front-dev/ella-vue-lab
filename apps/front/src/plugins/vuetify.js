import '@mdi/font/css/materialdesignicons.css';
import '@/styles/vuetify-layer.css';
import { createVuetify } from 'vuetify';

export default createVuetify({
  // 주 색상은 공개 스타일 base.css의 --primary-blue-900와 맞춘다
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: { primary: '#1f6feb', error: '#d93654' },
      },
    },
  },
});
