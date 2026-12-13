<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { requestPost } from "../store";
import { email } from "../auth";
const props = defineProps({ id: String });
const router = useRouter();
const editing = props.id !== undefined;
const path = editing ? "/" + encodeURIComponent(props.id) : "";
const body = ref(""),
  error = ref(""),
  busy = ref(false),
  ready = ref(!editing);
let active = true;
onUnmounted(() => {
  active = false;
});

async function run(method, content) {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    const post = await requestPost(path, method, content);
    if (!active) return;
    if (method === "GET") {
      body.value = post.content;
      ready.value = true;
    } else await router.replace("/");
  } catch (e) {
    if (!active) return;
    if (!email.value) await router.replace("/login");
    else error.value = e.message;
  } finally {
    busy.value = false;
  }
}
onMounted(() => {
  if (!editing) return;
  if (!/^[1-9][0-9]*$/.test(props.id)) {
    error.value = "Invalid post ID.";
    return;
  }
  run("GET");
});
function save() {
  if (ready.value && body.value.trim())
    run(editing ? "PUT" : "POST", body.value);
}
function remove() {
  if (editing && ready.value && window.confirm("Delete this post permanently?"))
    run("DELETE");
}
</script>
<template>
  <main class="form-page">
    <form class="form-card editor" @submit.prevent="save">
      <h1>{{ editing ? "A Post" : "Add Post" }}</h1>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="!ready && busy" role="status">Loading post…</p>
      <template v-if="ready">
        <div class="field">
          <label for="body">Body</label>
          <textarea
            id="body"
            placeholder="body"
            v-model="body"
            required
            :disabled="busy"
            rows="3"
          ></textarea>
        </div>
        <div class="buttons">
          <button
            class="primary-button"
            type="submit"
            :disabled="busy || !body.trim()"
          >
            {{ editing ? "Update" : "Add" }}
          </button>
          <button
            v-if="editing"
            class="primary-button remove"
            type="button"
            :disabled="busy"
            @click="remove"
          >
            Delete
          </button>
        </div>
      </template>
    </form>
  </main>
</template>
<style scoped>
.editor {
  width: min(100%, 520px);
  gap: 22px;
  border-radius: 16px;
  padding: 32px;
}
.editor h1 {
  margin: 0;
}
.field {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 22px;
}
.field label {
  font-size: 16px;
  color: var(--text);
}
textarea {
  min-width: 0;
  min-height: 84px;
  line-height: 1.5;
  border-radius: 10px;
  font-size: 16px;
}
.buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}
.buttons button {
  min-width: 108px;
  border-radius: 12px;
  margin: 0;
}
.remove {
  color: #ff9797;
  background: transparent;
  border: 1px solid #99473f;
}
.remove:hover:enabled {
  background: #742c24;
  color: white;
}
@media (max-width: 480px) {
  .field {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .editor {
    padding: 20px;
  }
  .buttons {
    gap: 10px;
  }
}
</style>
