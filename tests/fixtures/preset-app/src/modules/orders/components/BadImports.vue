<script setup lang="ts">
import Swal from 'sweetalert2';
import axios from 'axios';
import type { Invoice } from '@/modules/billing/types';
import { isLoggedIn } from '@/modules/auth/session';

interface Props {
  invoice?: Invoice;
}

withDefaults(defineProps<Props>(), { invoice: undefined });

void Swal;
void axios;
void isLoggedIn;
</script>

<template>
  <p class="bad-imports">Imports</p>
</template>
