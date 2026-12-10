import { createRouter, createWebHistory } from 'vue-router'
import OverviewPage from './views/OverviewPage.vue'

const routes = [
  { path: '/', name: 'Overview', component: OverviewPage },
  { path: '/project/:id', name: 'Project', component: () => import('./views/ProjectPage.vue') },
  { path: '/timeline', name: 'Timeline', component: () => import('./views/TimelinePage.vue') },
  { path: '/atm-plan', name: 'AtmPlan', component: () => import('./views/AtmPlanPage.vue') },
  { path: '/network', name: 'Network', component: () => import('./views/NetworkPage.vue') },
  { path: '/funding', name: 'Funding', component: () => import('./views/FundingPage.vue') },
  { path: '/partners', name: 'Partners', component: () => import('./views/PartnersPage.vue') },
  { path: '/sesar-explained', name: 'SesarExplained', component: () => import('./views/GuidePage.vue') },
  { path: '/guide', redirect: (to) => ({ path: '/sesar-explained', hash: to.hash }) },
  // TRL page hidden 2026-12-10 until the TRL values are reviewed; /trl falls through to the redirect below.
  // { path: '/trl', name: 'Trl', component: () => import('./views/TrlPage.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (to, from, saved) => saved || (to.hash ? { el: to.hash, top: 72, behavior: from.path === to.path ? 'smooth' : 'auto' } : { top: 0 }),
})
