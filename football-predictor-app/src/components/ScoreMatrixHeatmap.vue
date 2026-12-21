<template>
  <div class="score-matrix-wrapper">
    <table class="score-matrix">
      <thead>
        <tr>
          <th class="score-matrix__corner">
            <span class="score-matrix__corner-label">{{ homeTeamName }} \ {{ awayTeamName }}</span>
          </th>
          <th
            v-for="(_, awayGoals) in scoreMatrix[0]"
            :key="awayGoals"
            class="text-center score-matrix__axis font-mono"
          >
            {{ awayGoals }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, homeGoals) in scoreMatrix" :key="homeGoals">
          <th class="text-center score-matrix__axis font-mono">{{ homeGoals }}</th>
          <td
            v-for="(probability, awayGoals) in row"
            :key="awayGoals"
            class="score-matrix__cell font-mono"
            :class="{ 'score-matrix__cell--peak': isPeak(Number(homeGoals), Number(awayGoals)) }"
            :style="{ backgroundColor: cellColor(probability), color: cellTextColor(probability) }"
          >
            {{ (probability * 100).toFixed(1) }}
          </td>
        </tr>
      </tbody>
    </table>

    <div class="score-matrix__footer">
      <div class="text-caption score-matrix__hint">
        Lignes = buts {{ homeTeamName }} · colonnes = buts {{ awayTeamName }} ·
        <span class="score-matrix__peak-dot"></span>
        score le plus probable
      </div>
      <div class="score-matrix__scale" aria-hidden="true">
        <span class="text-caption">peu probable</span>
        <span class="score-matrix__scale-bar"></span>
        <span class="text-caption">très probable</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ScoreMatrix } from '@/types/domain';

const props = defineProps<{
  scoreMatrix: ScoreMatrix;
  homeTeamName: string;
  awayTeamName: string;
}>();

const maxProbability = computed(() => Math.max(...props.scoreMatrix.flat(), 0.0001));

const peakCoordinates = computed(() => {
  let peakHome = 0;
  let peakAway = 0;
  let peakValue = -1;
  props.scoreMatrix.forEach((row, homeGoals) => {
    row.forEach((probability, awayGoals) => {
      if (probability > peakValue) {
        peakValue = probability;
        peakHome = homeGoals;
        peakAway = awayGoals;
      }
    });
  });
  return { home: peakHome, away: peakAway };
});

function isPeak(homeGoals: number, awayGoals: number): boolean {
  return peakCoordinates.value.home === homeGoals && peakCoordinates.value.away === awayGoals;
}

// Échelle vert profond (couleur de marque) plutôt qu'un bleu générique :
// la matrice de scores est l'élément signature de l'écran résultat.
function cellColor(probability: number): string {
  const intensity = probability / maxProbability.value;
  return `rgba(27, 58, 47, ${intensity.toFixed(3)})`;
}

// Texte clair sur les cases foncées, encre sur les cases claires - jamais
// de texte illisible quel que soit le niveau d'intensité.
function cellTextColor(probability: number): string {
  const intensity = probability / maxProbability.value;
  return intensity > 0.45 ? '#f4f5f1' : '#1a1d18';
}
</script>

<style scoped>
.score-matrix-wrapper {
  overflow-x: auto;
}

.score-matrix {
  border-collapse: collapse;
  width: 100%;
}

.score-matrix__corner {
  min-width: 64px;
}

.score-matrix__corner-label {
  font-size: 11px;
  color: #5b6b63;
  white-space: nowrap;
}

.score-matrix__axis {
  padding: 6px 8px;
  color: #5b6b63;
  font-size: 13px;
  border: 1px solid rgba(27, 58, 47, 0.12);
}

.score-matrix__cell {
  border: 1px solid rgba(27, 58, 47, 0.12);
  padding: 8px 10px;
  min-width: 52px;
  text-align: center;
  font-size: 14px;
  transition: outline-color 0.15s ease;
}

.score-matrix__cell--peak {
  position: relative;
  outline: 2px solid #c98a2c;
  outline-offset: -2px;
  font-weight: 600;
}

.score-matrix__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}

.score-matrix__hint {
  color: #5b6b63;
}

.score-matrix__peak-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border: 2px solid #c98a2c;
  border-radius: 1px;
  vertical-align: middle;
  margin: 0 2px;
}

.score-matrix__scale {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #5b6b63;
}

.score-matrix__scale-bar {
  display: inline-block;
  width: 72px;
  height: 8px;
  border-radius: 2px;
  background: linear-gradient(to right, rgba(27, 58, 47, 0.04), rgba(27, 58, 47, 0.95));
  border: 1px solid rgba(27, 58, 47, 0.12);
}
</style>
