class_name ConnectionQuality
extends RefCounted
## CONNEXION MAUVAISE (17/12/2026, retour de joueur) : le client mesure son ping (aller-retour `latency_ping` / `latency_pong`, cf. `LatencyMonitor`) et prévient le joueur par un message ORANGE quand il est mauvais.
## Règles pures et testées : ce qu'est un mauvais ping, combien de mesures on lisse, le texte, et l'attente entre deux messages (pas de spam). Le message lui-même passe par `Notifier.warning` (5 s à l'écran).

## Au-dessus de ce ping (ms), la connexion est jugée mauvaise.
const BAD_MS := 100.0
## Nombre de dernières mesures lissées (médiane) : une seule pointe isolée ne prévient pas, deux mauvaises sur trois (≈ 9 s) oui.
const WINDOW := 3
## Un message au plus tous les… (s).
const WARN_COOLDOWN_S := 180.0
## Intervalle entre deux mesures (s).
const PING_INTERVAL_S := 3.0

## `samples` + la nouvelle mesure, réduits aux `WINDOW` dernières.
static func with_sample(samples: Array[float], ping_ms: float) -> Array[float]:
	var next: Array[float] = samples.duplicate()
	next.append(ping_ms)
	while next.size() > WINDOW:
		next.pop_front()
	return next

## Valeur MÉDIANE des mesures (0 sans mesure) : contrairement à une moyenne, une pointe isolée ne la fait pas monter.
static func smoothed(samples: Array[float]) -> float:
	if samples.is_empty():
		return 0.0
	var sorted: Array[float] = samples.duplicate()
	sorted.sort()
	var middle := sorted.size() / 2
	if sorted.size() % 2 == 1:
		return sorted[middle]
	return (sorted[middle - 1] + sorted[middle]) / 2.0

## Ce ping lissé est-il mauvais ?
static func is_bad(ping_ms: float) -> bool:
	return ping_ms > BAD_MS

## Faut-il prévenir maintenant ? Fenêtre de mesures pleine, ping lissé mauvais, et pas de message depuis `WARN_COOLDOWN_S` (`last_warned_s` < 0 = jamais).
static func should_warn(samples: Array[float], now_s: float, last_warned_s: float) -> bool:
	if samples.size() < WINDOW or not is_bad(smoothed(samples)):
		return false
	return last_warned_s < 0.0 or now_s - last_warned_s >= WARN_COOLDOWN_S

## Le message affiché.
static func message(ping_ms: float) -> String:
	return "Connexion instable… (ping : %d ms)" % int(round(ping_ms))
