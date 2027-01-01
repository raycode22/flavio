import { createApp, nextTick, ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import ToolCatalog from './ToolCatalog.vue'
import InfoPage from './InfoPage.vue'
import { toolRoute, tools } from './catalog'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: ToolCatalog, meta: { title: 'Tool catalog' } },
    { path: '/privacy', component: InfoPage, name: 'privacy', meta: { title: 'Privacy & data' } },
    ...tools.map(toolRoute),
    { path: '/:pathMatch(.*)*', component: InfoPage, meta: { title: 'Page not found' } },
  ],
})

router.afterEach((to, from, failure) => {
  if (failure) return
  document.title = `${to.meta.title} · Flavio`
  if (from.matched.length) {
    void nextTick(() => {
      document.querySelector('main')?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    })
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
const failedTool = ref('')
router.onError((_error, to) => {
  failedTool.value = tools.find(tool => tool.id === to.name)?.route ?? ''
  if (!failedTool.value) showError()
})
router.afterEach((_to, _from, failure) => {
  if (!failure) failedTool.value = ''
})
app.provide('failedTool', failedTool)
app.use(router)
void router.isReady().catch(async () => {
  if (!failedTool.value) throw new Error('Initial navigation failed')
  const path = failedTool.value
  await router.replace('/')
  failedTool.value = path
}).then(() => app.mount('#app')).catch(showError)
