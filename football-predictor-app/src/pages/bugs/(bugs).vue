<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">Signaler un bug</div>

    <q-card flat bordered class="q-mb-lg">
      <q-card-section>
        <q-input
          v-model="description"
          type="textarea"
          outlined
          autogrow
          :input-style="{ minHeight: '120px' }"
          label="Décris le problème (écran concerné, ce que tu as fait, ce qui s'est passé…)"
          :maxlength="MAX_LENGTH"
          counter
        />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn
          color="primary"
          label="Enregistrer"
          icon="send"
          :loading="bugReports.submitting.value"
          :disable="!description.trim()"
          @click="onSubmit"
        />
      </q-card-actions>
    </q-card>

    <div class="text-subtitle1 q-mb-sm">Signalements</div>

    <q-inner-loading :showing="bugReports.loading.value" />

    <div v-if="!bugReports.loading.value && !bugReports.reports.value.length" class="text-grey-7">
      Aucun bug signalé pour le moment.
    </div>

    <q-list v-else bordered separator>
      <q-item v-for="report in bugReports.reports.value" :key="report.id">
        <q-item-section>
          <q-item-label caption class="font-mono">
            #{{ report.id }} — {{ formatMatchDate(report.createdAt) }}
          </q-item-label>
          <q-item-label class="bug-description">{{ report.description }}</q-item-label>
          <q-item-label v-if="report.resolutionNote != null" caption class="bug-description">
            Correction<span v-if="report.resolvedAt != null" class="font-mono">
              ({{ formatMatchDate(report.resolvedAt) }})</span
            >
            : {{ report.resolutionNote }}
          </q-item-label>
        </q-item-section>
        <q-item-section side top>
          <q-chip
            dense
            square
            :color="report.status === 'fixed' ? 'positive' : 'secondary'"
            text-color="white"
            :label="report.status === 'fixed' ? 'Corrigé' : 'Ouvert'"
          />
          <q-btn
            v-if="report.status === 'open'"
            flat
            dense
            round
            icon="delete"
            aria-label="Supprimer"
            @click="onDelete(report.id)"
          />
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useBugReports } from '@/composables/useBugReports';
import { formatMatchDate } from '@/utils/date';

// Même plafond que l'Assert\Length de l'entité BugReport côté API.
const MAX_LENGTH = 5000;

const $q = useQuasar();
const bugReports = useBugReports();
const description = ref('');

async function onSubmit(): Promise<void> {
  try {
    await bugReports.submit(description.value.trim());
    description.value = '';
    $q.notify({ type: 'positive', message: 'Bug enregistré.' });
  } catch {
    $q.notify({ type: 'negative', message: "Impossible d'enregistrer le bug." });
  }
}

function onDelete(id: number): void {
  $q.dialog({
    title: 'Supprimer ce signalement ?',
    message: `Le bug #${id} sera définitivement supprimé.`,
    cancel: true,
  }).onOk(() => {
    bugReports.remove(id).catch(() => {
      $q.notify({ type: 'negative', message: 'Suppression impossible.' });
    });
  });
}

onMounted(() => {
  void bugReports.load();
});
</script>

<style scoped>
.bug-description {
  white-space: pre-wrap;
}
</style>
