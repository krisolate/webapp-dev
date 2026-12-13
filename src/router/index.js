import { createRouter, createWebHistory } from "vue-router";
import Home from "../views/HomeView.vue";
import PostView from "../views/PostView.vue";
import AddPostView from "../views/AddPostView.vue";
import Signup from "../views/SignupView.vue";
import Login from "../views/LoginView.vue";
import Contacts from "../views/ContactsView.vue";
import { auth, email } from "../auth";
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: Home, meta: { requiresAuth: true } },
    { path: "/contact-us", name: "contact-us", component: Contacts },
    { path: "/signup", name: "signup", component: Signup },
    {
      path: "/posts/:id",
      name: "post",
      component: PostView,
      meta: { requiresAuth: true },
    },
    {
      path: "/add-post",
      name: "add-post",
      component: AddPostView,
      meta: { requiresAuth: true },
    },
    { path: "/login", name: "login", component: Login },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return;
  try {
    await auth("me");
  } catch {
    email.value = "";
    return "/login";
  }
});
export default router;
