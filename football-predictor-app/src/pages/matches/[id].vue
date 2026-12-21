<template>
  <q-page padding v-if="match">
    <q-breadcrumbs class="q-mb-md">
      <q-breadcrumbs-el label="Matchs" to="/matches" />
      <q-breadcrumbs-el :label="`${match.homeTeam.name} vs ${match.awayTeam.name}`" />
    </q-breadcrumbs>

    <div class="text-h6">
      {{ match.homeTeam.name }}
      <span :class="matchScoreLabel ? 'font-mono' : ''">{{ matchScoreLabel ?? 'vs' }}</span>
      {{ match.awayTeam.name }}
    </div>
    <div class="text-caption text-grey-7 q-mb-md">
      {{ formatMatchDate(match.matchDate) }}
      <span v-if="match.matchday != null">
        — Journée <span class="font-mono">{{ match.matchday }}</span></span
      >
    </div>

    <q-tabs v-model="activeTab" align="left" class="q-mb-md">
      <q-tab name="fiche" label="Fiche match" />
      <q-tab name="team" label="Fiche équipe" />
      <q-tab name="prediction" :label="predictionTabLabel" />
      <q-tab name="players" label="Joueurs absents" />
    </q-tabs>

    <q-separator class="q-mb-md" />

    <div v-show="activeTab === 'fiche'">
      <div class="row q-col-gutter-md">
        <div class="col-12">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1">Pronostic manuel</div>

              <div v-if="pronosticState.pronostic.value">
                <div>
                  Résultat prédit :
                  <strong>{{
                    matchResultLabel(pronosticState.pronostic.value.predictedResult)
                  }}</strong>
                </div>
                <div v-if="pronosticState.pronostic.value.predictedHomeGoals != null">
                  Score :
                  <span class="font-mono"
                    >{{ pronosticState.pronostic.value.predictedHomeGoals }} -
                    {{ pronosticState.pronostic.value.predictedAwayGoals }}</span
                  >
                </div>
                <div class="text-caption text-grey-7">Pronostic déjà enregistré pour ce match.</div>
              </div>

              <q-form v-else @submit="onSubmitPronostic">
                <q-option-group
                  v-model="pronosticForm.predictedResult"
                  :options="matchResultOptions"
                  color="primary"
                  class="q-mb-sm"
                />
                <div class="row q-col-gutter-sm q-mb-sm">
                  <q-input
                    v-model.number="pronosticForm.predictedHomeGoals"
                    type="number"
                    min="0"
                    label="Buts domicile (optionnel)"
                    class="col"
                  />
                  <q-input
                    v-model.number="pronosticForm.predictedAwayGoals"
                    type="number"
                    min="0"
                    label="Buts extérieur (optionnel)"
                    class="col"
                  />
                </div>
                <q-btn
                  type="submit"
                  color="primary"
                  label="Enregistrer le pronostic"
                  :loading="pronosticState.loading.value"
                />
              </q-form>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <div class="row q-col-gutter-md q-mt-md">
        <div class="col-12">
          <div class="text-caption text-grey-7 q-mb-xs">
            Compositions & absents (FotMob)
            <q-spinner v-if="matchLineup.loading.value" size="14px" class="q-ml-xs" />
          </div>
        </div>

        <div v-if="lineup && !lineup.found" class="col-12 text-grey-7">
          Compositions indisponibles pour ce match sur FotMob.
        </div>

        <template v-else-if="lineup?.found">
          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-subtitle1">
                  {{ lineup.home?.team_name ?? match.homeTeam.name }}
                </div>
                <div v-if="lineup.home?.formation" class="text-caption text-grey-7 q-mb-sm">
                  Formation {{ lineup.home.formation }}
                  <span v-if="lineup.home.team_rating != null">
                    — Note d'équipe
                    <span class="font-mono">{{ lineup.home.team_rating }}</span></span
                  >
                </div>

                <template v-if="lineup.home?.starters.length">
                  <div class="text-caption text-grey-7">Titulaires</div>
                  <q-list dense class="q-mb-sm">
                    <q-item v-for="p in lineup.home.starters" :key="p.id" class="q-px-none">
                      <q-item-section>
                        <span v-if="p.shirt_number" class="font-mono">{{ p.shirt_number }}. </span
                        >{{ p.name }}
                      </q-item-section>
                      <q-item-section v-if="p.rating != null" side>
                        <q-badge color="primary" class="font-mono">{{ p.rating }}</q-badge>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </template>

                <div class="text-caption text-grey-7">Absents</div>
                <div v-if="!lineup.home?.unavailable.length" class="text-grey-7">
                  Aucun absent signalé.
                </div>
                <q-list v-else dense>
                  <q-item v-for="(u, idx) in lineup.home.unavailable" :key="idx" class="q-px-none">
                    <q-item-section>
                      <q-item-label>{{ u.name }}</q-item-label>
                      <q-item-label caption>
                        {{ u.type ?? 'Motif inconnu' }}
                        <span v-if="u.expected_return">
                          — retour prévu : {{ u.expected_return }}</span
                        >
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-subtitle1">
                  {{ lineup.away?.team_name ?? match.awayTeam.name }}
                </div>
                <div v-if="lineup.away?.formation" class="text-caption text-grey-7 q-mb-sm">
                  Formation {{ lineup.away.formation }}
                  <span v-if="lineup.away.team_rating != null">
                    — Note d'équipe
                    <span class="font-mono">{{ lineup.away.team_rating }}</span></span
                  >
                </div>

                <template v-if="lineup.away?.starters.length">
                  <div class="text-caption text-grey-7">Titulaires</div>
                  <q-list dense class="q-mb-sm">
                    <q-item v-for="p in lineup.away.starters" :key="p.id" class="q-px-none">
                      <q-item-section>
                        <span v-if="p.shirt_number" class="font-mono">{{ p.shirt_number }}. </span
                        >{{ p.name }}
                      </q-item-section>
                      <q-item-section v-if="p.rating != null" side>
                        <q-badge color="primary" class="font-mono">{{ p.rating }}</q-badge>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </template>

                <div class="text-caption text-grey-7">Absents</div>
                <div v-if="!lineup.away?.unavailable.length" class="text-grey-7">
                  Aucun absent signalé.
                </div>
                <q-list v-else dense>
                  <q-item v-for="(u, idx) in lineup.away.unavailable" :key="idx" class="q-px-none">
                    <q-item-section>
                      <q-item-label>{{ u.name }}</q-item-label>
                      <q-item-label caption>
                        {{ u.type ?? 'Motif inconnu' }}
                        <span v-if="u.expected_return">
                          — retour prévu : {{ u.expected_return }}</span
                        >
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-card-section>
            </q-card>
          </div>
        </template>
      </div>

      <div class="row q-col-gutter-md q-mt-md">
        <div class="col-12 col-md-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1">Information manuelle</div>

              <q-form @submit="onSubmitAdjustment">
                <q-select
                  v-model="adjustmentForm.teamId"
                  :options="teamOptions"
                  emit-value
                  map-options
                  label="Équipe concernée"
                  class="q-mb-sm"
                  :rules="[(v) => v !== null || 'Sélectionnez une équipe']"
                />
                <q-select
                  v-model="adjustmentForm.adjustmentType"
                  :options="adjustmentTypeOptions"
                  emit-value
                  map-options
                  label="Type d'ajustement"
                  class="q-mb-sm"
                  :rules="[(v) => !!v || 'Sélectionnez un type']"
                />
                <q-select
                  v-model="adjustmentForm.player"
                  :options="playerSearch.options.value"
                  option-label="name"
                  label="Joueur concerné (optionnel)"
                  class="q-mb-sm"
                  use-input
                  clearable
                  fill-input
                  hide-selected
                  input-debounce="300"
                  hint="Tapez un nom pour rechercher, ou saisissez un nouveau nom pour l'ajouter"
                  :loading="playerSearch.loading.value"
                  new-value-mode="toggle"
                  @filter="onFilterPlayers"
                  @new-value="onNewPlayer"
                >
                  <template #no-option>
                    <q-item>
                      <q-item-section class="text-grey-7"> Aucun joueur trouvé. </q-item-section>
                    </q-item>
                  </template>
                </q-select>
                <q-input
                  v-model="adjustmentForm.justification"
                  type="textarea"
                  label="Justification (obligatoire)"
                  class="q-mb-sm"
                  :rules="[(v) => !!v?.trim() || 'La justification est obligatoire']"
                />
                <q-btn
                  type="submit"
                  color="primary"
                  label="Ajouter"
                  :loading="adjustmentsState.loading.value"
                />
              </q-form>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'team'">
      <div class="row q-col-gutter-md">
        <div
          v-for="team in [match.homeTeam, match.awayTeam]"
          :key="team.id"
          class="col-12 col-md-6"
        >
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 q-mb-sm">{{ team.name }}</div>

              <div class="text-caption text-grey-7 q-mb-xs">
                Forme récente (FotMob)
                <q-spinner v-if="fotmobLoadingIds.has(team.id)" size="14px" class="q-ml-xs" />
              </div>
              <div
                v-if="!fotmobLoadingIds.has(team.id) && fotmobRecentForm(team).length === 0"
                class="text-grey-7 q-mb-sm"
              >
                Indisponible.
              </div>
              <q-list v-else dense class="q-mb-sm">
                <q-item
                  v-for="entry in fotmobRecentForm(team)"
                  :key="`${entry.date}-${entry.opponent}`"
                  class="q-px-none"
                >
                  <q-item-section avatar>
                    <q-badge
                      :color="
                        entry.result === 'W'
                          ? 'positive'
                          : entry.result === 'D'
                            ? 'grey'
                            : 'negative'
                      "
                    >
                      {{ formResultLabel(entry.result) }}
                    </q-badge>
                  </q-item-section>
                  <q-item-section>
                    {{ entry.is_home ? entry.opponent : `@ ${entry.opponent}` }}
                    <span class="font-mono">({{ entry.score }})</span>
                    <span class="text-caption text-grey-7 font-mono">
                      {{ formatShortDate(entry.date) }}</span
                    >
                  </q-item-section>
                </q-item>
              </q-list>

              <div v-if="xgForms.get(team.id)" class="text-caption text-grey-7">
                xG brut :
                <span class="font-mono">{{ xgForms.get(team.id)!.rawXgAverage.toFixed(2) }}</span
                >, ajusté
                <q-icon name="info" size="14px">
                  <q-tooltip>
                    xG ajusté à la force défensive des adversaires affrontés (xG brut × xGA moyen de
                    ligue / xGA moyen de l'adversaire) — plus élevé que le brut si l'équipe a
                    affronté des défenses meilleures que la moyenne, plus faible si elle a affronté
                    des défenses plus faibles. Calculé sur les
                    {{ xgForms.get(team.id)!.matchesConsidered }} derniers matchs.
                  </q-tooltip>
                </q-icon>
                :
                <span class="font-mono">{{
                  xgForms.get(team.id)!.adjustedXgAverage.toFixed(2)
                }}</span>
              </div>

              <q-separator class="q-my-sm" />
              <div class="text-caption text-grey-7 q-mb-xs">
                Stats (saison {{ match.season }})
                <q-spinner v-if="fotmobLoadingIds.has(team.id)" size="14px" class="q-ml-xs" />
              </div>
              <div
                v-if="fotmobStats.get(team.id) && !fotmobStats.get(team.id)!.found"
                class="text-grey-7"
              >
                Indisponible pour cette saison sur FotMob.
              </div>
              <q-list v-else-if="fotmobGeneralRows(team).length" dense>
                <q-item v-for="row in fotmobGeneralRows(team)" :key="row.label" class="q-px-none">
                  <q-item-section>
                    <q-item-label caption>{{ row.label }}</q-item-label>
                    <q-item-label class="font-mono">{{ row.value }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>

              <template v-if="fotmobSideRows(team).length">
                <q-separator class="q-my-sm" />
                <div class="text-caption text-grey-7 q-mb-xs">
                  Stats {{ fotmobSideLabel(team) }}
                </div>
                <q-list dense>
                  <q-item v-for="row in fotmobSideRows(team)" :key="row.label" class="q-px-none">
                    <q-item-section>
                      <q-item-label caption>{{ row.label }}</q-item-label>
                      <q-item-label>{{ row.value }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>
              </template>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 q-mb-sm">Confrontations directes</div>
              <div v-if="headToHead.length === 0" class="text-grey-7">
                Aucune confrontation directe connue.
              </div>
              <q-list v-else dense>
                <q-item v-for="h2h in headToHead" :key="h2h.id">
                  <q-item-section>
                    {{ h2h.homeTeam.name }}
                    <span class="font-mono">{{ h2h.homeGoalsFt }} - {{ h2h.awayGoalsFt }}</span>
                    {{ h2h.awayTeam.name }}
                    <span class="text-caption text-grey-7 font-mono"
                      >({{ formatShortDate(h2h.matchDate) }})</span
                    >
                  </q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'prediction'">
      <!-- Prédiction figée dès le coup d'envoi (refus 422 côté API) : une
      prédiction régénérée après coup fausserait l'indice de précision. -->
      <template v-if="match.status !== 'finished' && !kickoffPassed">
        <div v-if="!prediction" class="text-grey-7 q-mb-md">
          <div class="q-mb-sm">Aucune prédiction pour ce match.</div>
          <q-btn
            color="secondary"
            label="Générer la prédiction DC"
            :loading="generating"
            @click="onGeneratePrediction"
          />
        </div>
        <q-btn
          v-else
          outline
          color="secondary"
          label="Régénérer la prédiction DC"
          class="q-mb-md"
          :loading="generating"
          @click="onGeneratePrediction"
        />
      </template>

      <q-banner
        v-if="prediction && (prediction.homeLowData || prediction.awayLowData)"
        dense
        rounded
        class="bg-warning text-dark q-mb-md"
      >
        <template #avatar>
          <q-icon name="warning" />
        </template>
        {{ lowDataWarningLabel }} manque{{
          prediction.homeLowData && prediction.awayLowData ? 'nt' : ''
        }}
        d'historique récent en Ligue 1 (moins de 10 matchs) : la prédiction pour
        {{
          prediction.homeLowData && prediction.awayLowData
            ? 'ces équipes repose'
            : 'cette équipe repose'
        }}
        sur une valeur par défaut approximative, à prendre avec prudence.
      </q-banner>

      <div class="row q-col-gutter-md">
        <template v-if="match.status !== 'finished' && prediction">
          <div class="col-12 col-md-5">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-subtitle1 q-mb-md">Probabilités 1N2</div>

                <div class="q-mb-sm">
                  <div>
                    {{ match.homeTeam.name }} —
                    <span class="font-mono">{{ formatPercent(prediction.homeWinProb) }}</span>
                  </div>
                  <q-linear-progress
                    :value="Number(prediction.homeWinProb)"
                    color="primary"
                    size="12px"
                  />
                </div>
                <div class="q-mb-sm">
                  <div>
                    Nul — <span class="font-mono">{{ formatPercent(prediction.drawProb) }}</span>
                  </div>
                  <q-linear-progress
                    :value="Number(prediction.drawProb)"
                    color="grey"
                    size="12px"
                  />
                </div>
                <div class="q-mb-sm">
                  <div>
                    {{ match.awayTeam.name }} —
                    <span class="font-mono">{{ formatPercent(prediction.awayWinProb) }}</span>
                  </div>
                  <q-linear-progress
                    :value="Number(prediction.awayWinProb)"
                    color="secondary"
                    size="12px"
                  />
                </div>

                <q-separator class="q-my-md" />

                <div class="text-subtitle2">Indice de confiance</div>
                <q-badge :color="confidenceColor" class="q-mt-xs font-mono">
                  {{ confidence.label }} ({{ (confidence.index * 100).toFixed(0) }}%)
                </q-badge>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-md-7">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-subtitle1 q-mb-md">Matrice de scores</div>
                <ScoreMatrixHeatmap
                  :score-matrix="prediction.scoreMatrix"
                  :home-team-name="match.homeTeam.name"
                  :away-team-name="match.awayTeam.name"
                />
              </q-card-section>
            </q-card>
          </div>
        </template>

        <div v-if="match.status !== 'finished'" class="col-12">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 q-mb-sm">
                Cotes bookmaker (value betting)
                <q-spinner v-if="bookmakerOdds.loading.value" size="14px" class="q-ml-xs" />
              </div>

              <div v-if="oddsData && !oddsData.oddsAvailable" class="text-caption text-grey-7">
                {{ oddsData.reason }}
              </div>

              <template v-else-if="oddsData?.oddsAvailable">
                <div class="text-caption text-grey-7 q-mb-sm">
                  Cotes récupérées le
                  <span class="font-mono">{{ formatMatchDate(oddsData.fetchedAt!) }}</span>
                  <span v-if="oddsData.quota">
                    — quota The Odds API :
                    <span class="font-mono">{{ oddsData.quota.remaining }}/500</span> restants ce
                    mois-ci</span
                  >
                  <q-icon name="info" size="14px" class="q-ml-xs">
                    <q-tooltip>
                      value = (probabilité du modèle × cote) - 1. Positive : le modèle estime
                      l'issue plus probable que la cote implicite (normalisée, marge du bookmaker
                      retirée). "Mise recom." = quart de Kelly (plus prudent que le Kelly plein,
                      trop agressif en pratique) : % de bankroll à miser. Ces cotes sont mises en
                      cache, jamais rafraîchies automatiquement — voir le menu admin.
                    </q-tooltip>
                  </q-icon>
                </div>

                <q-markup-table dense flat bordered>
                  <thead>
                    <tr>
                      <th class="text-left">Bookmaker</th>
                      <th class="text-right">{{ match.homeTeam.name }}</th>
                      <th class="text-right">Nul</th>
                      <th class="text-right">{{ match.awayTeam.name }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bm in oddsData.bookmakers" :key="bm.key">
                      <td>{{ bm.title }}</td>
                      <td
                        v-for="outcome in oddsOutcomeKeys"
                        :key="outcome"
                        class="text-right value-cell"
                        :class="bm.value[outcome] > 0 ? 'value-cell--positive' : ''"
                      >
                        <div
                          class="font-mono"
                          :class="bm.value[outcome] > 0 ? 'text-weight-bold' : ''"
                        >
                          {{ bm.odds[outcome].toFixed(2) }}
                        </div>
                        <div class="text-caption text-grey-7 font-mono">
                          value {{ bm.value[outcome] >= 0 ? '+' : ''
                          }}{{ (bm.value[outcome] * 100).toFixed(1) }}%
                        </div>
                        <!-- "Mise recom." = quart de Kelly (bm.kelly[outcome].quarter),
                        pas le Kelly plein - cf. tooltip juste au-dessus du tableau. -->
                        <div
                          v-if="bm.value[outcome] > 0"
                          class="text-caption value-cell__stake font-mono"
                        >
                          Mise recom. : {{ (bm.kelly[outcome].quarter * 100).toFixed(1) }}%
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </q-markup-table>
              </template>

              <div v-else class="text-caption text-grey-7">Chargement des cotes…</div>
            </q-card-section>
          </q-card>
        </div>

        <div v-else class="col-12">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 q-mb-sm">
                Statistiques du match (FotMob)
                <q-spinner v-if="matchLineup.loading.value" size="14px" class="q-ml-xs" />
              </div>

              <div v-if="!lineup?.stats?.summary.length" class="text-caption text-grey-7">
                Statistiques indisponibles pour ce match sur FotMob.
              </div>

              <template v-else>
                <q-markup-table dense flat bordered class="q-mb-sm">
                  <thead>
                    <tr>
                      <th class="text-left">{{ match.homeTeam.name }}</th>
                      <th class="text-center">Statistique</th>
                      <th class="text-right">{{ match.awayTeam.name }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(s, idx) in lineup.stats.summary" :key="idx">
                      <td class="font-mono">{{ s.home ?? '—' }}</td>
                      <td class="text-center text-grey-7">{{ s.title }}</td>
                      <td class="text-right font-mono">{{ s.away ?? '—' }}</td>
                    </tr>
                  </tbody>
                </q-markup-table>

                <q-expansion-item
                  v-if="lineup.stats.detailed_stats.length"
                  dense
                  label="Statistiques détaillées"
                >
                  <q-markup-table dense flat bordered>
                    <thead>
                      <tr>
                        <th class="text-left">{{ match.homeTeam.name }}</th>
                        <th class="text-center">Statistique</th>
                        <th class="text-right">{{ match.awayTeam.name }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(s, idx) in lineup.stats.detailed_stats" :key="idx">
                        <td class="font-mono">{{ s.home ?? '—' }}</td>
                        <td class="text-center text-grey-7">
                          <span class="text-weight-medium">{{ s.category }}</span> —
                          {{ s.title }}
                        </td>
                        <td class="text-right font-mono">{{ s.away ?? '—' }}</td>
                      </tr>
                    </tbody>
                  </q-markup-table>
                </q-expansion-item>
              </template>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'players'">
      <div v-if="absentPlayers.length === 0" class="text-grey-7">
        Aucun joueur absent renseigné pour ce match.
        <q-btn flat color="primary" label="Aller à la fiche match" @click="activeTab = 'fiche'" />
      </div>

      <div v-else class="row q-col-gutter-md">
        <div v-for="adj in absentPlayers" :key="adj.id" class="col-12 col-md-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1">{{ adj.player!.name }}</div>
              <div class="text-caption text-grey-7 q-mb-sm">
                {{ adj.team.name }} — {{ adjustmentTypeLabel(adj.adjustmentType) }}
              </div>
              <div class="q-mb-sm">{{ adj.justification }}</div>

              <q-btn
                v-if="!reports.has(adj.id)"
                color="secondary"
                label="Voir le rapport de forme"
                :loading="reportLoadingIds.has(adj.id)"
                @click="onFetchReport(adj)"
              />
              <div v-if="reportLoadingIds.has(adj.id)" class="text-caption text-grey-7 q-mt-sm">
                Recherche sur FotMob en cours…
              </div>

              <template v-if="reports.get(adj.id)">
                <div v-if="!reports.get(adj.id)!.found" class="text-grey-7 q-mt-sm">
                  Aucune information trouvée sur FotMob pour ce joueur.
                </div>
                <div v-else class="q-mt-sm">
                  <div class="text-caption text-grey-7">
                    {{ reports.get(adj.id)!.player?.position ?? '—' }} —
                    {{ reports.get(adj.id)!.player?.team ?? '—' }}
                  </div>
                  <div class="q-gutter-xs q-my-xs">
                    <q-badge
                      v-for="(stat, idx) in reports.get(adj.id)!.season_summary ?? []"
                      :key="idx"
                      color="primary"
                    >
                      {{ stat.title }} : <span class="font-mono">{{ stat.value ?? '—' }}</span>
                    </q-badge>
                  </div>
                  <q-markup-table dense flat bordered class="q-mb-sm">
                    <thead>
                      <tr>
                        <th class="text-left">Date</th>
                        <th class="text-left">Adversaire</th>
                        <th class="text-right">Note</th>
                        <th class="text-right">Min.</th>
                        <th class="text-right">Buts</th>
                        <th class="text-right">Passes D.</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(rm, idx) in reports.get(adj.id)!.recent_matches ?? []" :key="idx">
                        <td class="font-mono">{{ formatShortDate(rm.date) }}</td>
                        <td>{{ rm.opponent ?? '—' }}</td>
                        <td class="text-right font-mono">{{ rm.rating ?? '—' }}</td>
                        <td class="text-right font-mono">{{ rm.minutes_played ?? '—' }}</td>
                        <td class="text-right font-mono">{{ rm.goals }}</td>
                        <td class="text-right font-mono">{{ rm.assists }}</td>
                      </tr>
                    </tbody>
                  </q-markup-table>

                  <q-expansion-item dense label="Statistiques détaillées">
                    <q-list dense>
                      <q-item
                        v-for="(stat, idx) in reports.get(adj.id)!.detailed_stats ?? []"
                        :key="idx"
                      >
                        <q-item-section>
                          <q-item-label caption
                            >{{ stat.category }} — {{ stat.title }}</q-item-label
                          >
                          <q-item-label class="font-mono">{{ stat.value ?? '—' }}</q-item-label>
                        </q-item-section>
                      </q-item>
                    </q-list>
                  </q-expansion-item>
                </div>
              </template>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>

  <q-page v-else padding>
    <q-inner-loading :showing="matchesStore.loading" />
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useQuasar } from 'quasar';
import { useMatchesStore } from '@/stores/matches-store';
import { usePredictionsStore } from '@/stores/predictions-store';
import { useManualAdjustments } from '@/composables/useManualAdjustments';
import { useManualPronostic } from '@/composables/useManualPronostic';
import { usePlayerSearch } from '@/composables/usePlayerSearch';
import { usePlayerFotmobReport } from '@/composables/usePlayerFotmobReport';
import { useMatchLineup } from '@/composables/useMatchLineup';
import { useTeamXgForm } from '@/composables/useTeamXgForm';
import { useTeamFotmobStats } from '@/composables/useTeamFotmobStats';
import { useBookmakerOdds } from '@/composables/useBookmakerOdds';
import { getHeadToHead } from '@/utils/teamStats';
import { computeConfidence } from '@/utils/confidence';
import { formatMatchDate, formatShortDate } from '@/utils/date';
import ScoreMatrixHeatmap from '@/components/ScoreMatrixHeatmap.vue';
import type {
  AdjustmentType,
  ManualAdjustment,
  MatchBookmakerOdds,
  MatchLineup,
  MatchResult,
  Player,
  PlayerFotmobReport,
  Team,
  TeamFotmobStats,
  TeamStandingRow,
  TeamXgForm,
} from '@/types/domain';

const route = useRoute();
const $q = useQuasar();
const matchId = Number((route.params as { id: string }).id);

const matchesStore = useMatchesStore();
const predictionsStore = usePredictionsStore();

const match = computed(() => matchesStore.getById(matchId).value);
const kickoffPassed = computed(
  () => !!match.value && new Date(match.value.matchDate).getTime() <= Date.now(),
);
const prediction = computed(() => predictionsStore.byMatchId.get(matchId) ?? null);

const matchScoreLabel = computed(() => {
  if (!match.value || match.value.status !== 'finished') return null;
  return `${match.value.homeGoalsFt} - ${match.value.awayGoalsFt}`;
});

const predictionTabLabel = computed(() =>
  match.value?.status === 'finished' ? 'Stats' : 'Résultat Prédiction DC',
);

const activeTab = ref<'fiche' | 'team' | 'prediction' | 'players'>('fiche');
const generating = ref(false);

const headToHead = computed(() => {
  if (!match.value) return [];
  return getHeadToHead(matchesStore.matches, match.value.homeTeam.id, match.value.awayTeam.id);
});

const teamOptions = computed(() => {
  if (!match.value) return [];
  return [
    { label: match.value.homeTeam.name, value: match.value.homeTeam.id },
    { label: match.value.awayTeam.name, value: match.value.awayTeam.id },
  ];
});

const adjustmentTypeOptions: Array<{ label: string; value: AdjustmentType }> = [
  { label: 'Blessure', value: 'injury' },
  { label: 'Suspension', value: 'suspension' },
  { label: 'Fatigue', value: 'fatigue' },
  { label: 'Autre', value: 'other' },
];

function adjustmentTypeLabel(type: AdjustmentType): string {
  return adjustmentTypeOptions.find((o) => o.value === type)?.label ?? type;
}

const matchResultOptions: Array<{ label: string; value: MatchResult }> = [
  { label: 'Victoire domicile', value: 'home' },
  { label: 'Match nul', value: 'draw' },
  { label: 'Victoire extérieur', value: 'away' },
];

function matchResultLabel(result: MatchResult): string {
  return matchResultOptions.find((o) => o.value === result)?.label ?? result;
}

const adjustmentsState = useManualAdjustments(matchId);
const playerSearch = usePlayerSearch();
const adjustmentForm = reactive<{
  teamId: number | null;
  adjustmentType: AdjustmentType | null;
  player: Player | null;
  justification: string;
}>({
  teamId: null,
  adjustmentType: null,
  player: null,
  justification: '',
});

function onFilterPlayers(val: string, update: (callback: () => void) => void): void {
  update(() => {
    void playerSearch.search(val);
  });
}

function onNewPlayer(
  val: string,
  done: (item?: Player, mode?: 'add' | 'add-unique' | 'toggle') => void,
): void {
  const name = val.trim();
  if (!name) {
    done();
    return;
  }
  const existing = playerSearch.options.value.find(
    (p) => p.name.toLowerCase() === name.toLowerCase(),
  );
  if (existing) {
    done(existing, 'toggle');
    return;
  }
  playerSearch
    .createPlayer(name)
    .then((created) => done(created, 'toggle'))
    .catch(() => {
      $q.notify({ type: 'negative', message: 'Impossible de créer le joueur.' });
      done();
    });
}

async function onSubmitAdjustment(): Promise<void> {
  if (
    adjustmentForm.teamId === null ||
    adjustmentForm.adjustmentType === null ||
    !adjustmentForm.justification.trim()
  ) {
    return;
  }
  try {
    await adjustmentsState.addAdjustment(
      adjustmentForm.teamId,
      adjustmentForm.adjustmentType,
      adjustmentForm.justification,
      adjustmentForm.player?.id ?? null,
    );
    adjustmentForm.teamId = null;
    adjustmentForm.adjustmentType = null;
    adjustmentForm.player = null;
    adjustmentForm.justification = '';
    $q.notify({ type: 'positive', message: 'Ajustement enregistré.' });
  } catch {
    $q.notify({ type: 'negative', message: "Erreur lors de l'enregistrement de l'ajustement." });
  }
}

const matchLineup = useMatchLineup();
const lineup = ref<MatchLineup | null>(null);

async function loadLineup(): Promise<void> {
  try {
    lineup.value = await matchLineup.fetchLineup(matchId);
  } catch {
    lineup.value = { found: false };
  }
}

const pronosticState = useManualPronostic(matchId);
const pronosticForm = reactive<{
  predictedResult: MatchResult;
  predictedHomeGoals: number | null;
  predictedAwayGoals: number | null;
}>({
  predictedResult: 'home',
  predictedHomeGoals: null,
  predictedAwayGoals: null,
});

async function onSubmitPronostic(): Promise<void> {
  try {
    await pronosticState.submit(
      pronosticForm.predictedResult,
      pronosticForm.predictedHomeGoals,
      pronosticForm.predictedAwayGoals,
    );
    $q.notify({ type: 'positive', message: 'Pronostic enregistré.' });
  } catch {
    $q.notify({
      type: 'negative',
      message: 'Ce pronostic existe déjà pour ce match ou une erreur est survenue.',
    });
    await pronosticState.load();
  }
}

async function onGeneratePrediction(): Promise<void> {
  generating.value = true;
  try {
    await predictionsStore.generate(matchId);
    $q.notify({ type: 'positive', message: 'Prédiction générée.' });
    activeTab.value = 'prediction';
  } catch (e) {
    const detail =
      e && typeof e === 'object' && 'response' in e
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((e as any).response?.data?.detail as string | undefined)
        : undefined;
    $q.notify({ type: 'negative', message: detail ?? 'Impossible de générer la prédiction.' });
  } finally {
    generating.value = false;
  }
}

function formatPercent(value: string): string {
  return `${(Number(value) * 100).toFixed(1)}%`;
}

const confidence = computed(() => {
  if (!prediction.value) return { index: 0, label: '' };
  return computeConfidence(
    Number(prediction.value.homeWinProb),
    Number(prediction.value.drawProb),
    Number(prediction.value.awayWinProb),
  );
});

const confidenceColor = computed(() => {
  if (confidence.value.index >= 0.66) return 'positive';
  if (confidence.value.index >= 0.33) return 'warning';
  return 'negative';
});

const lowDataWarningLabel = computed(() => {
  if (!prediction.value || !match.value) return '';
  const names: string[] = [];
  if (prediction.value.homeLowData) names.push(match.value.homeTeam.name);
  if (prediction.value.awayLowData) names.push(match.value.awayTeam.name);
  return names.join(' et ');
});

const absentPlayers = computed(() =>
  // skip_null_values (API Platform) : un adjustment sans joueur arrive avec
  // player === undefined, pas null - comparaison large indispensable.
  adjustmentsState.adjustments.value.filter((adj) => adj.player != null),
);

const playerReport = usePlayerFotmobReport();
const reports = reactive(new Map<number, PlayerFotmobReport>());
const reportLoadingIds = reactive(new Set<number>());

async function onFetchReport(adjustment: ManualAdjustment): Promise<void> {
  if (!adjustment.player) return;
  reportLoadingIds.add(adjustment.id);
  try {
    const report = await playerReport.fetchReport(adjustment.player.id, adjustment.team.name);
    reports.set(adjustment.id, report);
  } catch (e) {
    const detail =
      e && typeof e === 'object' && 'response' in e
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((e as any).response?.data?.detail as string | undefined)
        : undefined;
    $q.notify({
      type: 'negative',
      message: detail ?? 'Impossible de récupérer le rapport joueur.',
    });
  } finally {
    reportLoadingIds.delete(adjustment.id);
  }
}

const bookmakerOdds = useBookmakerOdds();
const oddsData = ref<MatchBookmakerOdds | null>(null);
const oddsOutcomeKeys: Array<'home' | 'draw' | 'away'> = ['home', 'draw', 'away'];

async function loadBookmakerOdds(): Promise<void> {
  try {
    oddsData.value = await bookmakerOdds.fetchOdds(matchId);
  } catch {
    oddsData.value = {
      oddsAvailable: false,
      reason: 'Erreur lors de la récupération des cotes.',
      quota: null,
    };
  }
}

const teamXgForm = useTeamXgForm();
const xgForms = reactive(new Map<number, TeamXgForm>());

async function loadTeamXgForm(teamId: number): Promise<void> {
  try {
    xgForms.set(teamId, await teamXgForm.fetchTeamXgForm(teamId));
  } catch {
    // Indicateur informatif : une erreur ne doit pas bloquer le reste de la fiche.
  }
}

const teamFotmobStats = useTeamFotmobStats();
const fotmobStats = reactive(new Map<number, TeamFotmobStats>());
const fotmobLoadingIds = reactive(new Set<number>());
const fotmobLoadedIds = new Set<number>();

async function loadFotmobStats(teamId: number, season: string): Promise<void> {
  if (fotmobLoadedIds.has(teamId) || fotmobLoadingIds.has(teamId)) return;
  fotmobLoadingIds.add(teamId);
  try {
    fotmobStats.set(teamId, await teamFotmobStats.fetchTeamFotmobStats(teamId, season));
  } catch {
    fotmobStats.set(teamId, { found: false });
  } finally {
    fotmobLoadingIds.delete(teamId);
    fotmobLoadedIds.add(teamId);
  }
}

// Chargement asynchrone, non bloquant, déclenché à l'ouverture de l'onglet
// "Fiche équipe" (pas de bouton) — une seule fois par équipe.
watch(activeTab, (tab) => {
  if (tab === 'team' && match.value) {
    void loadFotmobStats(match.value.homeTeam.id, match.value.season);
    void loadFotmobStats(match.value.awayTeam.id, match.value.season);
  }
});

function fotmobRecentForm(team: Team) {
  return fotmobStats.get(team.id)?.recent_form ?? [];
}

// FotMob renvoie W/D/L (Win/Draw/Loss) ; on affiche V/N/D (Victoire/Nul/Défaite).
function formResultLabel(result: 'W' | 'D' | 'L'): string {
  return { W: 'V', D: 'N', L: 'D' }[result];
}

function fotmobStandingFor(team: Team): TeamStandingRow | null {
  const stats = fotmobStats.get(team.id);
  if (!stats?.standings || !match.value) return null;
  const side = team.id === match.value.homeTeam.id ? 'home' : 'away';
  return stats.standings[side] ?? stats.standings.total;
}

function fotmobSideLabel(team: Team): string {
  return match.value && team.id === match.value.homeTeam.id ? '(domicile)' : '(extérieur)';
}

// Stats générales (saison complète), classement toutes équipes confondues.
function fotmobGeneralRows(team: Team): Array<{ label: string; value: string }> {
  const stats = fotmobStats.get(team.id);
  if (!stats?.found) return [];

  const standing = stats.standings?.total ?? null;
  const rows: Array<{ label: string; value: string }> = [];

  if (standing) {
    rows.push({
      label: 'Classement général',
      value: `${standing.position ?? '—'}e, ${standing.points ?? '—'} pts (${standing.wins ?? '—'}V ${standing.draws ?? '—'}N ${standing.losses ?? '—'}D)`,
    });
    rows.push({
      label: 'Buts pour / contre',
      value: `${standing.goals_for ?? '—'} / ${standing.goals_against ?? '—'}`,
    });
  }

  rows.push({
    label: 'xG pour / contre',
    value: `${stats.expected_goals_for ?? '—'} / ${stats.expected_goals_against ?? '—'}`,
  });
  rows.push({ label: 'Note moyenne', value: `${stats.rating ?? '—'}` });
  rows.push({ label: 'Tirs cadrés / match', value: `${stats.shots_on_target_per_match ?? '—'}` });
  rows.push({ label: 'Occasions (saison)', value: `${stats.big_chances ?? '—'}` });
  rows.push({
    label: 'Touches surface adverse (saison)',
    value: `${stats.touches_opp_box ?? '—'}`,
  });
  rows.push({
    label: 'CPA pour (buts / xG)',
    value: `${stats.set_piece_goals_for ?? '—'} / ${stats.set_piece_xg_for ?? '—'}`,
  });
  rows.push({
    label: 'CPA contre (buts / xG)',
    value: `${stats.set_piece_goals_against ?? '—'} / ${stats.set_piece_xg_against ?? '—'}`,
  });
  rows.push({
    label: 'Possession récup. dernier tiers / match',
    value: `${stats.possession_won_final_third_per_match ?? '—'}`,
  });
  rows.push({ label: 'Arrêts / match', value: `${stats.saves_per_match ?? '—'}` });

  return rows;
}

// Stats spécifiques au rôle domicile/extérieur de l'équipe dans ce match.
function fotmobSideRows(team: Team): Array<{ label: string; value: string }> {
  const stats = fotmobStats.get(team.id);
  if (!stats?.found) return [];

  const standing = fotmobStandingFor(team);
  if (!standing) return [];

  return [
    {
      label: 'Classement',
      value: `${standing.position ?? '—'}e, ${standing.points ?? '—'} pts (${standing.wins ?? '—'}V ${standing.draws ?? '—'}N ${standing.losses ?? '—'}D)`,
    },
    {
      label: 'Buts pour / contre',
      value: `${standing.goals_for ?? '—'} / ${standing.goals_against ?? '—'}`,
    },
  ];
}

onMounted(async () => {
  await matchesStore.fetchAll();
  await Promise.all([
    adjustmentsState.load(),
    pronosticState.load(),
    predictionsStore.fetchForMatch(matchId),
    loadLineup(),
    loadBookmakerOdds(),
    ...(match.value
      ? [loadTeamXgForm(match.value.homeTeam.id), loadTeamXgForm(match.value.awayTeam.id)]
      : []),
  ]);
});
</script>

<style scoped>
/* Value bets : l'ambre est l'unique signal de valeur/alerte dans l'app -
   jamais réutilisé pour autre chose (cf. direction de design FP-4). */
.value-cell--positive {
  background-color: rgba(201, 138, 44, 0.12);
}

.value-cell--positive .text-weight-bold {
  color: #c98a2c;
}

.value-cell__stake {
  color: #c98a2c;
  font-weight: 600;
}
</style>
