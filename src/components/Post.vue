<script setup>
defineProps({ post: { type: Object, required: true } });
const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
</script>
<template>
  <article class="entry">
    <time :datetime="post.createdAt">{{
      date.format(new Date(post.createdAt))
    }}</time>
    <p>{{ post.content }}</p>
  </article>
</template>
<style scoped>
.entry {
  background: var(--surface);
  padding: 20px;
  border-radius: 12px;
}
time {
  display: block;
  text-align: right;
  font-size: 14px;
  color: #b5b5af;
}
p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.55;
  margin: 22px 0 4px;
}
</style>
