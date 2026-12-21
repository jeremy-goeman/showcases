<template>
  <q-page padding>
    <div class="row items-center q-mb-md q-gutter-sm">
      <div class="text-h6 col">Journal des erreurs</div>
      <q-btn-toggle
        v-model="levelFilter"
        dense
        no-caps
        unelevated
        toggle-color="primary"
        :options="[
          { label: 'Tout', value: null },
          { label: 'Erreurs', value: 'error' },
          { label: 'Avertissements', value: 'warning' },
        ]"
      />
      <q-btn flat dense round icon="refresh" aria-label="Rafraîchir" @click="reload" />
      <q-btn
        flat
        dense
        icon="delete_sweep"
        label="Tout effacer"
        :disable="!appLogs.logs.value.length"
        @click="onPurge"
      />
    </div>

    <div class="text-caption text-grey-7 q-mb-md">
      Erreurs de l'API, des scripts Python qu'elle lance et des crons. Conservées 30 jours.
    </div>

    <q-inner-loading :showing="appLogs.loading.value" />

    <div v-if="!appLogs.loading.value && !appLogs.logs.value.length" class="text-grey-7">
      Aucune erreur enregistrée.
    </div>

    <q-list v-else bordered separator>
      <q-expansion-item
        v-for="log in appLogs.logs.value"
        :key="log.id"
        :header-class="log.level === 'error' ? 'log-error' : 'log-warning'"
      >
        <template #header>
          <q-item-section avatar>
            <q-icon
              :name="log.level === 'error' ? 'error' : 'warning'"
              :color="log.level === 'error' ? 'negative' : 'warning'"
            />
          </q-item-section>
          <q-item-section>
            <q-item-label caption class="font-mono">
              {{ formatMatchDate(log.createdAt) }} — {{ log.source }}
            </q-item-label>
            <q-item-label class="log-message">{{ log.message }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-btn
              flat
              dense
              round
              icon="delete"
              aria-label="Supprimer"
              @click.stop="onDelete(log.id)"
            />
          </q-item-section>
        </template>

        <q-card flat>
          <q-card-section v-if="log.context" class="q-pt-none">
            <pre class="log-context font-mono">{{ formatContext(log.context) }}</pre>
          </q-card-section>
          <q-card-section v-else class="q-pt-none text-grey-7">Pas de détail.</q-card-section>
        </q-card>
      </q-expansion-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useAppLogs } from '@/composables/useAppLogs';
import { formatMatchDate } from '@/utils/date';
import type { AppLogLevel } from '@/types/domain';

const $q = useQuasar();
const appLogs = useAppLogs();
const levelFilter = ref<AppLogLevel | null>(null);

// Les sorties de scripts (stderr, traceback) sont des chaînes multilignes :
// on les affiche telles quelles plutôt qu'avec des \n échappés par JSON.
function formatContext(context: Record<string, unknown>): string {
  return Object.entries(context)
    .filter(([, value]) => value !== null && value !== '' && !(Array.isArray(value) && !value.length))
    .map(([key, value]) => {
      if (typeof value === 'string') {
        return value.includes('\n') ? `${key} :\n${value}` : `${key} : ${value}`;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return `${key} :\n${formatContext(value as Record<string, unknown>).replace(/^/gm, '  ')}`;
      }
      if (Array.isArray(value)) {
        return `${key} :\n${value.map((v) => `  ${String(v)}`).join('\n')}`;
      }
      return `${key} : ${String(value)}`;
    })
    .join('\n');
}

async function reload(): Promise<void> {
  try {
    await appLogs.load(levelFilter.value);
    if (!levelFilter.value) {
      appLogs.markAllSeen();
    }
  } catch {
    $q.notify({ type: 'negative', message: 'Impossible de charger le journal.' });
  }
}

function onDelete(id: number): void {
  appLogs.remove(id).catch(() => {
    $q.notify({ type: 'negative', message: 'Suppression impossible.' });
  });
}

function onPurge(): void {
  $q.dialog({
    title: 'Vider le journal ?',
    message: 'Toutes les entrées seront définitivement supprimées.',
    cancel: true,
  }).onOk(() => {
    appLogs.purge().catch(() => {
      $q.notify({ type: 'negative', message: 'Impossible de vider le journal.' });
    });
  });
}

watch(levelFilter, () => void reload());

onMounted(() => void reload());
</script>

<style scoped>
.log-message {
  white-space: pre-wrap;
  word-break: break-word;
}

.log-context {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 12px;
  margin: 0;
  max-height: 400px;
  overflow: auto;
}

:deep(.log-error) {
  border-left: 3px solid var(--q-negative);
}

:deep(.log-warning) {
  border-left: 3px solid var(--q-warning);
}
</style>
