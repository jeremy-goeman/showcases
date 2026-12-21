<template>
  <q-page padding>
    <div class="text-h6 q-mb-md">Matchs joués sans score</div>

    <q-inner-loading :showing="matchesStore.loading" />

    <div v-if="!matchesStore.loading && pendingMatches.length === 0" class="text-grey-7">
      Aucun match en attente de score.
    </div>

    <q-list v-else bordered separator>
      <q-item v-for="match in pendingMatches" :key="match.id">
        <q-item-section>
          <q-item-label>{{ match.homeTeam.name }} vs {{ match.awayTeam.name }}</q-item-label>
          <q-item-label caption class="font-mono">{{
            formatMatchDate(match.matchDate)
          }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-btn
            color="primary"
            label="Actualiser le score"
            :loading="refreshingIds.has(match.id)"
            @click="onRefresh(match.id)"
          />
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useQuasar } from 'quasar';
import { useMatchesStore } from '@/stores/matches-store';
import { usePrecisionIndex } from '@/composables/usePrecisionIndex';
import { formatMatchDate } from '@/utils/date';

const $q = useQuasar();
const matchesStore = useMatchesStore();
const precision = usePrecisionIndex();

const refreshingIds = reactive(new Set<number>());

const pendingMatches = computed(() => {
  const now = Date.now();
  return matchesStore.matches
    .filter(
      (m) =>
        new Date(m.matchDate).getTime() < now && (m.homeGoalsFt == null || m.awayGoalsFt == null),
    )
    .sort((a, b) => a.matchDate.localeCompare(b.matchDate));
});

async function onRefresh(matchId: number): Promise<void> {
  refreshingIds.add(matchId);
  try {
    const outcome = await matchesStore.refreshResult(matchId);
    if (outcome.updated && outcome.match) {
      $q.notify({
        type: 'positive',
        message: `Score mis à jour : ${outcome.match.homeGoalsFt} - ${outcome.match.awayGoalsFt}`,
      });
      // Nouveau résultat → l'indice de précision de l'en-tête change.
      precision.refresh().catch(() => {});
    } else {
      $q.notify({
        type: 'warning',
        message: outcome.message ?? "Ce match n'a pas encore été joué.",
      });
    }
  } catch (e) {
    const detail =
      e && typeof e === 'object' && 'response' in e
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((e as any).response?.data?.detail as string | undefined)
        : undefined;
    $q.notify({
      type: 'negative',
      message: detail ?? 'Impossible de récupérer le résultat (Understat et FotMob).',
    });
  } finally {
    refreshingIds.delete(matchId);
  }
}

onMounted(() => {
  void matchesStore.fetchAll();
});
</script>
