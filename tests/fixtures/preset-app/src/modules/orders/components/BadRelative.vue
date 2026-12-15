<script setup lang="ts">
// Dentro del módulo, un relativo vale; hacia otro módulo, no.
import type { Order } from '../types';
import type { Invoice } from '../../billing/types';

interface Props {
  order?: Order;
  invoice?: Invoice;
}

withDefaults(defineProps<Props>(), { order: undefined, invoice: undefined });
</script>

<template>
  <p class="bad-relative">Relativos</p>
</template>
