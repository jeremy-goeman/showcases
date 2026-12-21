<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">Matchs joués</div>

    <q-inner-loading :showing="matchesStore.loading" />

    <div v-if="!matchesStore.loading && playedMatches.length === 0" class="text-grey-7">
      Aucun match joué pour le moment.
    </div>

    <template v-else-if="playedMatches.length">
      <q-input
        v-model="search"
        dense
        outlined
        clearable
        debounce="300"
        placeholder="Rechercher une équipe…"
        class="q-mb-md"
        style="max-width: 400px"
      >
        <template #prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-table
        :rows="filteredMatches"
        :columns="columns"
        row-key="id"
        flat
        bordered
        :pagination="{ rowsPerPage: 20, sortBy: 'matchDate', descending: true }"
        @row-click="(_evt, row) => router.push(`/matches/${row.id}`)"
      >
        <template #body-cell-matchDate="props">
          <q-td :props="props" class="font-mono">{{ formatShortDate(props.row.matchDate) }}</q-td>
        </template>
        <template #body-cell-score="props">
          <q-td :props="props" class="font-mono text-weight-medium">{{ props.value }}</q-td>
        </template>
      </q-table>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { QTableColumn } from 'quasar';
import { useMatchesStore } from '@/stores/matches-store';
import { formatShortDate } from '@/utils/date';

const router = useRouter();
const matchesStore = useMatchesStore();
const search = ref('');

const playedMatches = computed(() => matchesStore.matches.filter((m) => m.status === 'finished'));

const filteredMatches = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return playedMatches.value;
  return playedMatches.value.filter(
    (m) =>
      m.homeTeam.name.toLowerCase().includes(term) || m.awayTeam.name.toLowerCase().includes(term),
  );
});

const columns: QTableColumn[] = [
  { name: 'matchDate', label: 'Date', field: 'matchDate', align: 'left', sortable: true },
  {
    name: 'teams',
    label: 'Match',
    field: (row) => `${row.homeTeam.name} vs ${row.awayTeam.name}`,
    align: 'left',
  },
  {
    name: 'score',
    label: 'Score',
    field: (row) => `${row.homeGoalsFt ?? '—'} - ${row.awayGoalsFt ?? '—'}`,
    align: 'center',
  },
];

onMounted(() => {
  void matchesStore.fetchAll();
});
</script>
