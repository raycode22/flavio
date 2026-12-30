import { createApp, nextTick } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import ToolCatalog from './ToolCatalog.vue'
import InfoPage from './InfoPage.vue'
import { tools } from './catalog'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: ToolCatalog, meta: { title: 'Tool catalog' } },
    { path: '/privacy', component: InfoPage, name: 'privacy', meta: { title: 'Privacy & data' } },
    ...tools.map(tool => ({ path: tool.route, component: InfoPage, props: { tool }, meta: { title: tool.name } })),
    { path: '/:pathMatch(.*)*', component: InfoPage, meta: { title: 'Page not found' } },
  ],
})

router.afterEach((to, from, failure) => {
  if (failure) return
  document.title = `${to.meta.title} · Flavio`
  if (from.matched.length) {
    void nextTick(() => document.querySelector('main')?.focus())
    window.scrollTo(0, 0)
  }
})

function showError() {
  const message = document.createElement('p')
  message.setAttribute('role', 'alert')
  message.textContent = 'Flavio could not display this page. '
  const home = document.createElement('a')
  home.href = '/'
  home.textContent = 'Reload the catalog'
  message.append(home)
  document.body.replaceChildren(message)
}

const app = createApp(App)
app.config.errorHandler = showError
router.onError(showError)
app.use(router)
void router.isReady().then(() => app.mount('#app')).catch(showError)
