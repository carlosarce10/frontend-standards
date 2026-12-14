<script setup lang="ts">
const accent = '#ff0000';
const shade = 'rgb(255, 0, 0)';
const tone = 'grey';
</script>

<template>
  <div class="bad-color" :style="{ color: accent, background: shade }">
    <v-chip color="#00ff00">Hex</v-chip>
    <v-chip color="grey-lighten-1">Material</v-chip>
    <v-chip :color="tone ? 'red' : undefined">Expresión</v-chip>
    <span class="text-red">Clase</span>
  </div>
</template>

<style scoped>
.bad-color {
  color: #ff0000;
  font-size: 14px;
  font-family: Arial, sans-serif;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  background: rgba(255, 0, 0, 0.5);
}

.badColor {
  color: red;
}
</style>
