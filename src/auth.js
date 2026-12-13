import { ref } from "vue";
export const email = ref("");
export async function auth(action, body) {
  let response;
  try {
    response = await fetch(
      "/api/" + action,
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    );
    const data = await response.json();
    if (response.status === 401) email.value = "";
    if (!response.ok) throw Error(data.error || "Authentication failed.");
    email.value = data.email || "";
  } catch (error) {
    if (!response || error instanceof SyntaxError)
      throw Error("Cannot reach the API. Check that the server is running.");
    throw error;
  }
}
