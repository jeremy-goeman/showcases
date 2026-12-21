<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title class="app-title">Football Predictor</q-toolbar-title>

        <!-- Indice de précision du modèle (test de l'algo, vue admin). -->
        <q-btn
          v-if="precision.index.value"
          flat
          dense
          no-caps
          icon="track_changes"
          class="q-mr-sm"
          aria-label="Indice de précision"
          :label="
            precision.index.value.average != null
              ? `${precision.index.value.average.toFixed(1)} %`
              : '— %'
          "
        >
          <q-menu anchor="bottom right" self="top right">
            <q-card class="precision-card">
              <q-card-section class="q-pb-sm">
                <div class="text-subtitle1">Indice de précision</div>
                <div class="text-caption text-grey-7">
                  {{ precision.index.value.count }} match(s) évalué(s)
                  <span v-if="precision.index.value.excludedCount">
                    — {{ precision.index.value.excludedCount }} exclu(s) (prédiction générée après
                    le coup d'envoi)
                  </span>
                </div>
                <div class="text-caption text-grey-7 q-mt-xs">
                  Score exact : 100 %. Bon vainqueur/nul : 100 % − 10 par but d'écart. Mauvais : 50
                  % − 10 par but d'écart.
                </div>
              </q-card-section>
              <q-separator />
              <q-list
                v-if="precision.index.value.matches.length"
                dense
                separator
                class="precision-list"
              >
                <q-item
                  v-for="m in precision.index.value.matches"
                  :key="m.matchId"
                  clickable
                  v-close-popup
                  :to="`/matches/${m.matchId}`"
                >
                  <q-item-section>
                    <q-item-label>{{ m.homeTeam }} – {{ m.awayTeam }}</q-item-label>
                    <q-item-label caption class="font-mono">
                      {{ formatShortDate(m.matchDate) }} · prédit {{ m.predictedScore }} · réel
                      {{ m.actualScore }}
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-chip
                      dense
                      square
                      text-color="white"
                      :color="m.score >= 80 ? 'positive' : m.score >= 50 ? 'warning' : 'negative'"
                      :label="`${m.score} %`"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              <q-card-section v-else class="text-grey-7">
                Aucun match évaluable pour l'instant : l'indice se remplira au fil des résultats
                des matchs prédits avant leur coup d'envoi.
              </q-card-section>
            </q-card>
          </q-menu>
        </q-btn>

        <q-btn flat round icon="admin_panel_settings" aria-label="Menu admin">
          <q-badge v-if="appLogs.unseenCount.value" color="negative" floating rounded>
            {{ appLogs.unseenCount.value > 99 ? '99+' : appLogs.unseenCount.value }}
          </q-badge>
          <q-menu>
            <q-list>
              <q-item clickable v-close-popup to="/admin">
                <q-item-section avatar>
                  <q-icon name="edit_calendar" />
                </q-item-section>
                <q-item-section>Mettre à jour les scores</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onRefreshBookmakerOdds">
                <q-item-section avatar>
                  <q-icon name="currency_exchange" />
                </q-item-section>
                <q-item-section>Rafraîchir les cotes bookmaker</q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup to="/logs">
                <q-item-section avatar>
                  <q-icon name="receipt_long" />
                </q-item-section>
                <q-item-section>Journal des erreurs</q-item-section>
                <q-item-section v-if="appLogs.unseenCount.value" side>
                  <q-badge color="negative" rounded :label="appLogs.unseenCount.value" />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup to="/bugs">
                <q-item-section avatar>
                  <q-icon name="bug_report" />
                </q-item-section>
                <q-item-section>Signaler un bug</q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup @click="onLogout">
                <q-item-section avatar>
                  <q-icon name="logout" />
                </q-item-section>
                <q-item-section>Se déconnecter</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>

      <q-tabs align="left" active-color="accent" indicator-color="accent" class="text-white">
        <q-route-tab to="/matches" label="Matchs à venir" icon="sports_soccer" />
        <q-route-tab to="/matches-played" label="Matchs joués" icon="history" />
      </q-tabs>
    </q-header>

    <q-page-container>
      <!-- :key force un remount complet à chaque changement de route (pas
      seulement de composant) : sans ça, Vue Router réutilise l'instance de
      matches/[id].vue en navigant d'un match vers un autre (même composant),
      et matchId (const figée au setup) ne serait jamais réévalué. -->
      <router-view v-slot="{ Component }">
        <component :is="Component" :key="route.fullPath" />
      </router-view>
    </q-page-container>

    <q-footer bordered class="app-footer">
      <div class="text-center text-caption q-py-xs font-mono">
        Football Predictor — Beta v3 — © 2026
      </div>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { useAppLogs } from '@/composables/useAppLogs';
import { useBookmakerOddsRefresh } from '@/composables/useBookmakerOdds';
import { usePrecisionIndex } from '@/composables/usePrecisionIndex';
import { clearAccessToken } from '@/services/accessToken';
import { formatShortDate } from '@/utils/date';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const bookmakerOddsRefresh = useBookmakerOddsRefresh();
const appLogs = useAppLogs();
const precision = usePrecisionIndex();

// Badge du menu admin : nouvelles erreurs depuis la dernière visite du
// journal. Recompté à chaque navigation (une requête légère, itemsPerPage=1)
// pour qu'une erreur provoquée par une action apparaisse aussitôt. Pas sur
// /logs, où la page remet elle-même le compteur à zéro.
function refreshUnseenLogs(): void {
  if (route.path === '/logs') {
    return;
  }
  appLogs.refreshUnseenCount().catch(() => {
    // Silencieux : le badge est un confort, pas une fonctionnalité critique.
  });
}

onMounted(refreshUnseenLogs);
watch(() => route.path, refreshUnseenLogs);

// L'indice est recalculé côté API à chaque appel ; la page admin de mise à
// jour des scores le rafraîchit aussi après chaque résultat récupéré.
onMounted(() => {
  precision.refresh().catch(() => {
    // Silencieux : indicateur de test, pas critique.
  });
});

// Oublie le jeton sur cet appareil ; il faudra le ressaisir (il reste
// valide côté serveur tant qu'API_ACCESS_TOKEN n'est pas changé).
function onLogout(): void {
  clearAccessToken();
  void router.replace('/login');
}

// Le quota The Odds API (500/mois) est trop faible pour tolérer un
// double-clic accidentel : on bloque un nouveau rafraîchissement pendant 4
// heures après un succès (persisté en localStorage pour survivre à un
// rechargement de page).
const ODDS_REFRESH_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const ODDS_REFRESH_LAST_AT_KEY = 'oddsRefreshLastAt';

function formatRemainingCooldown(ms: number): string {
  const totalMinutes = Math.ceil(ms / 60000);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
}

async function onRefreshBookmakerOdds(): Promise<void> {
  const lastAt = Number(localStorage.getItem(ODDS_REFRESH_LAST_AT_KEY) ?? 0);
  const elapsed = Date.now() - lastAt;
  if (lastAt && elapsed < ODDS_REFRESH_COOLDOWN_MS) {
    $q.notify({
      type: 'warning',
      message: `Cotes déjà rafraîchies récemment - réessayez dans ${formatRemainingCooldown(ODDS_REFRESH_COOLDOWN_MS - elapsed)} (quota limité).`,
    });
    return;
  }

  $q.loading.show({ message: 'Récupération des cotes bookmaker en cours…' });
  try {
    const result = await bookmakerOddsRefresh.refresh();
    localStorage.setItem(ODDS_REFRESH_LAST_AT_KEY, String(Date.now()));
    $q.notify({
      type: 'positive',
      message: `${result.matchesUpdated} match(s) mis à jour (${result.bookmakersWritten} cote(s) bookmaker).`,
    });
  } catch (e) {
    const status =
      e && typeof e === 'object' && 'response' in e
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((e as any).response?.status as number | undefined)
        : undefined;
    const detail =
      e && typeof e === 'object' && 'response' in e
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((e as any).response?.data?.detail as string | undefined)
        : undefined;
    $q.notify({
      type: 'negative',
      message:
        status === 429
          ? (detail ?? 'Quota The Odds API épuisé pour ce mois-ci.')
          : (detail ?? 'Impossible de récupérer les cotes bookmaker.'),
    });
  } finally {
    $q.loading.hide();
  }
}
</script>

<style scoped>
.app-title {
  font-family: 'Fraunces', serif;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.precision-card {
  width: 380px;
  max-width: 90vw;
}

.precision-list {
  max-height: 50vh;
  overflow: auto;
}

.app-footer {
  background-color: #dfe3d7;
  color: #5b6b63;
}
</style>
