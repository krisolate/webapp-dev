<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { passwordErrors } from "../password";
import { auth } from "../auth";
const props = defineProps({ signup: Boolean });
const router = useRouter();
const email = ref(""),
  password = ref(""),
  error = ref(""),
  busy = ref(false);
const errors = computed(() =>
  props.signup ? passwordErrors(password.value) : [],
);
async function submit() {
  if (errors.value.length || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await auth(props.signup ? "signup" : "login", {
      email: email.value,
      password: password.value,
    });
    await router.replace("/");
    if (router.currentRoute.value.path === "/login")
      error.value = "Could not verify login. Check cookies.";
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <main class="form-page">
    <form class="form-card" @submit.prevent="submit">
      <h1>{{ signup ? "Sign up" : "Login" }}</h1>
      <div class="signup-field">
        <label for="email">Email</label
        ><input
          id="email"
          v-model.trim="email"
          placeholder="Email"
          type="email"
          autocomplete="email"
          required
        />
      </div>
      <div class="signup-field">
        <label for="password">Password</label
        ><input
          id="password"
          v-model="password"
          placeholder="Password"
          type="password"
          :autocomplete="signup ? 'new-password' : 'current-password'"
          required
        />
      </div>
      <ul v-if="password && errors.length" class="password-errors">
        <li v-for="item in errors" :key="item">{{ item }}</li>
      </ul>
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="signup-button-container">
        <button
          type="submit"
          class="primary-button"
          :disabled="busy || !!errors.length"
        >
          {{ signup ? "Signup" : "Login" }}
        </button>
        <template v-if="!signup"
          ><span>Or</span
          ><button
            type="button"
            class="primary-button"
            @click="router.push('/signup')"
          >
            Signup
          </button></template
        >
      </div>
    </form>
  </main>
</template>
