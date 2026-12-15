<script setup lang="ts">
import OrderCard from './OrderCard.vue';
import { formatMoney } from '@/shared/money';
import { computed } from 'vue';

const total = computed(() => formatMoney(1));
</script>

<template>
  <OrderCard :total="total" />
</template>
