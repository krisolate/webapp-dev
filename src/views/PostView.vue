<script setup>
import PostForm from "../components/PostForm.vue";
</script>
<template><PostForm :key="$route.params.id" :id="$route.params.id" /></template>
