import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import BackToTop from './components/BackToTop.vue'
import './index.css'
import './math/index.css'

export default {
  extends: DefaultTheme,
  // 挂在 layout-bottom 插槽：全站所有页面（首页、文档页）都会带上「回到顶部」按钮
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-bottom': () => h(BackToTop),
    })
  },
}
