<script setup>
import { onMounted, computed, ref } from "vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import { auth, email } from "../auth";
import Post from "../components/Post.vue";
const store = useStore(),
  router = useRouter();
const posts = computed(() => store.state.posts);
const busy = ref(false),
  error = ref("");
async function run(action) {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await action();
  } catch (e) {
    if (!email.value) await router.replace("/login");
    else error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function load() {
  return run(() => store.dispatch("loadPosts"));
}
onMounted(load);
function removeAll() {
  if (
    window.confirm(
      "Permanently delete all posts for everyone? This cannot be undone.",
    )
  )
    run(() => store.dispatch("deleteAll"));
}
function logout() {
  run(async () => {
    await auth("logout", {});
    await store.dispatch("clearPosts");
    await router.replace("/login");
  });
}
</script>
<template>
  <main class="feed">
    <button class="primary-button" :disabled="busy" @click="logout">
      Logout
    </button>
    <section class="entries" aria-label="Posts" tabindex="0" :aria-busy="busy">
      <p v-if="error" role="alert">
        {{ error }}
        <button class="primary-button" @click="load">Reload posts</button>
      </p>
      <p v-else-if="busy" role="status">Please wait…</p>
      <p v-else-if="!posts.length" role="status">No posts yet.</p>
      <RouterLink
        v-for="post in posts"
        :key="post.id"
        :to="{ name: 'post', params: { id: post.id } }"
        class="entry-link"
      >
        <Post :post="post" />
      </RouterLink>
    </section>
    <div class="actions">
      <RouterLink class="primary-button" to="/add-post">Add post</RouterLink>
      <button
        class="primary-button danger"
        :disabled="busy || !posts.length"
        @click="removeAll"
      >
        Delete all
      </button>
    </div>
  </main>
</template>
<style scoped>
.feed {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 14px;
  width: min(100%, 740px);
  margin: auto;
  padding: 6px 12px 12px;
}
.entries {
  overflow-y: auto;
  padding: 4px;
  scrollbar-gutter: stable both-edges;
}
.entries > p {
  text-align: center;
}
.entry-link {
  display: block;
  color: inherit;
  text-decoration: none;
  border-radius: 12px;
  margin-bottom: 12px;
}
.entry-link:hover,
.entry-link:focus-visible {
  outline: 2px solid #d96e5d;
}
.actions {
  display: flex;
  justify-content: space-between;
  padding: 0 12px;
}
.primary-button {
  justify-self: center;
  text-decoration: none;
  margin: 0;
  min-width: 106px;
  text-align: center;
}
.danger {
  background: transparent;
  color: #ff9797;
  border: 1px solid #99473f;
}
.danger:hover:enabled {
  background: #742c24;
  color: white;
}
@media (min-height: 480px) {
  :global(.page-container:has(.feed)) {
    height: 100dvh;
    min-height: 0;
  }
}
@media (max-height: 479px) {
  .feed {
    grid-template-rows: auto auto auto;
  }
}
</style>
