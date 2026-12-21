class_name TickClock
extends RefCounted
## HEURES RÉGULIÈRES DES TICKS du serveur (11/2026, retour de testeur : « le héros se fige très brièvement et régulièrement, ça donne un effet saccadé », sur le serveur distant seulement).
## Le serveur fait avancer les entités d'un pas FIXE par tick (1/15 s), mais date le message avec `Date.now()` PRIS APRÈS le calcul du tick (cf. `gameServer.ts`). La durée de ce calcul varie d'un tick à l'autre
## (≈ 3 ms en local, 10 à 20 ms sur le VPS, avec des pointes) : les dates sont irrégulières alors que les positions sont régulières. Interpolées sur ces dates, les positions donnent un héros qui ralentit puis rattrape
## (±10 % de vitesse à 15 Hz) : la saccade. Le numéro de tick, lui, est parfaitement régulier : on date chaque message `base + tick × intervalle`, `base` étant la moyenne glissante de (date reçue − tick × intervalle).
## Les dates restent ainsi dans l'horloge du serveur (même moyenne), sans la gigue du calcul. Pur : aucun nœud.

## Part de l'écart nouveau prise en compte à chaque message (moyenne glissante : ≈ 1 s pour suivre une dérive).
const SMOOTHING := 0.05
## Écart (ms) au-delà duquel la base est recalée d'un coup : le serveur a perdu du temps de jeu (ré-ancrage de sa boucle), ce n'est plus de la gigue.
const SNAP_MS := 150.0

var _base := 0.0
var _has_base := false

## La date régulière du message de numéro `tick` reçu avec la date `timestamp` (ms), pour des ticks de `interval_ms`. Sans numéro de tick (message personnel d'un changement d'abonnement) : la date reçue, inchangée.
func stamp(tick: int, timestamp: float, interval_ms: float) -> float:
	if tick == TickGuard.NO_TICK or interval_ms <= 0.0:
		return timestamp
	var offset := timestamp - float(tick) * interval_ms
	if not _has_base or absf(offset - _base) > SNAP_MS:
		_base = offset
		_has_base = true
	else:
		_base += SMOOTHING * (offset - _base)
	return _base + float(tick) * interval_ms
