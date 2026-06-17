<script setup lang="ts">
// Page redirection is handled globally by auth.global.tsx route middleware
definePageMeta({
  middleware: [
    function () {
      return navigateTo('/dashboard');
    }
  ]
});
</script>

<template>
  <div>Redirecting...</div>
</template>
