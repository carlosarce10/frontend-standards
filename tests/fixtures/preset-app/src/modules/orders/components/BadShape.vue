<script>
export default {
  name: 'BadShape',
  props: ['label'],
  emits: ['row-click'],
  methods: {
    click() {
      this.$emit('row-click');
    },
  },
};
</script>

<template>
  <button class="bad-shape" @click="click">{{ label }}</button>
</template>

<style>
.bad-shape {
  color: rgb(var(--v-theme-primary));
}
</style>
