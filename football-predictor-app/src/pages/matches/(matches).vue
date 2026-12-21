<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">
      Matchs à venir
      <span v-if="dateRangeLabel" class="text-subtitle2 text-grey-7"> — {{ dateRangeLabel }}</span>
    </div>

    <q-inner-loading :showing="matchesStore.loading" />

    <div v-if="!matchesStore.loading && displayedMatches.length === 0" class="text-grey-7">
      Aucun match à venir pour le moment.
    </div>

    <q-list v-else bordered separator class="match-list">
      <q-item
        v-for="match in displayedMatches"
        :key="match.id"
        clickable
        class="match-list__item"
        @click="router.push(`/matches/${match.id}`)"
      >
        <q-item-section>
          <q-item-label>{{ match.homeTeam.name }} vs {{ match.awayTeam.name }}</q-item-label>
          <q-item-label caption class="font-mono">{{
            formatMatchDate(match.matchDate)
          }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-icon name="chevron_right" color="primary" />
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useMatchesStore } from '@/stores/matches-store';
import { nextRoundMatches } from '@/utils/nextRoundMatches';
import { formatMatchDate, formatShortDate } from '@/utils/date';

const router = useRouter();
const matchesStore = useMatchesStore();

const displayedMatches = computed(() => nextRoundMatches(matchesStore.matches));

const dateRangeLabel = computed(() => {
  if (displayedMatches.value.length === 0) return null;
  const dates = displayedMatches.value.map((m) => m.matchDate).sort();
  const first = formatShortDate(dates[0]!);
  const last = formatShortDate(dates[dates.length - 1]!);
  return first === last ? first : `du ${first} au ${last}`;
});

onMounted(() => {
  void matchesStore.fetchAll();
});
</script>

<style scoped>
.match-list__item {
  border-left: 3px solid transparent;
  transition: border-color 0.15s ease;
}

.match-list__item:hover {
  border-left-color: #1b3a2f;
}
</style>
