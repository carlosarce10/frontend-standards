<script setup lang="ts">
import { ref } from 'vue';
import type { Order } from '@/modules/orders/types';
import { listOrders } from '@/modules/orders/services/orders.service';

interface Props {
  title?: string;
}

const props = withDefaults(defineProps<Props>(), { title: 'Pedidos' });
const emit = defineEmits<{ selectOrder: [id: string] }>();
const orders = ref<Order[]>([]);

async function load(): Promise<void> {
  try {
    orders.value = await listOrders();
  } catch (error) {
    throw new Error('No se pudieron cargar los pedidos', { cause: error });
  }
}

void load();
</script>

<template>
  <section class="orders">
    <h1 class="orders__title">{{ props.title }}</h1>
    <v-btn color="primary" variant="flat" @click="emit('selectOrder', '1')">
      Ver pedido
    </v-btn>
    <ul class="orders__list">
      <li
        v-for="order in orders"
        :key="order.id"
        class="orders__item orders__item--active"
      >
        {{ order.total }}
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.orders__title {
  font-size: var(--font-size-xl);
  color: rgb(var(--v-theme-on-surface));
}

.orders {
  &__list {
    display: grid;
  }
}

// El prefijo sólo para ajustar un bloque de la hoja global.
.c-card__title {
  font-size: var(--font-size-xl);
}

.orders__item--active {
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  background: rgba(var(--v-theme-primary), 0.08);
}
</style>
