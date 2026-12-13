<template>
  <header class="site-header">
    <nav class="navbar" aria-label="Main navigation">
      <RouterLink to="/" class="nav-link" active-class="active"
        >Home</RouterLink
      >
      <span aria-hidden="true">|</span>
      <RouterLink to="/contact-us" class="nav-link" active-class="active"
        >Contact Us</RouterLink
      >
    </nav>
  </header>
</template>
<style scoped>
.navbar {
  justify-content: center;
}
span {
  color: var(--text-secondary);
}
</style>
