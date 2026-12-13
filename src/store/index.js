import { createStore } from "vuex";
import { email } from "../auth";
export async function requestPost(path = "", method = "GET", content) {
  const response = await fetch("/api/posts" + path, {
    method,
    ...(content !== undefined
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }
      : {}),
  });
  if (response.status === 401) email.value = "";
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "Request failed.");
  return data;
}
export default createStore({
  state: () => ({ posts: [] }),
  mutations: {
    setPosts(state, posts) {
      state.posts = posts;
    },
  },
  actions: {
    async loadPosts({ commit }) {
      commit("setPosts", await requestPost());
    },
    async deleteAll({ commit }) {
      await requestPost("", "DELETE");
      commit("setPosts", []);
    },
    clearPosts({ commit }) {
      commit("setPosts", []);
    },
  },
});
