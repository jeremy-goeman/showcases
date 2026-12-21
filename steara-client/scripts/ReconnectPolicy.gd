class_name ReconnectPolicy
extends RefCounted
## RECONNEXION AUTOMATIQUE en pleine partie (16/11/2026) : quand la connexion tombe (application passée en arrière-plan sur téléphone, coupure du réseau), le client retente tout seul avec le jeton de
## l'appareil (`resume_session`) pendant la fenêtre de grâce du serveur (60 s : le héros reste en jeu, une reprise le retrouve tel quel). Règles PURES et testées ; `ConnectionRecovery` (autoload) ne fait que
## les appliquer, `Hud` n'affiche que le texte d'état.

enum State { IDLE, RECONNECTING, LOST }

## Durée pendant laquelle on insiste (s) : celle de `GRACE_WINDOW_S` côté serveur (au-delà, le héros a quitté le monde et la reprise recharge la base).
const WINDOW_S := 60.0
## Attente avant la tentative n° `attempt` (0 = tout de suite) ; la dernière valeur se répète.
const DELAYS_S: Array[float] = [0.0, 1.0, 2.0, 3.0, 5.0]
## Codes de fermeture qui disent « ne reviens pas » : fermeture voulue (1000), politique (1008), version refusée (4001), trop d'essais (4002), compte coupé ou adresse bloquée (4003, modération).
const NO_RETRY_CLOSE_CODES: Array[int] = [1000, 1008, 4001, 4002, 4003]
## Refus d'authentification qu'on retente : le serveur n'a pas encore vu partir l'ancienne connexion (il la détecte avec son battement, 15 à 30 s).
const RETRYABLE_AUTH_ERRORS: Array[String] = ["already_connected"]

## Attente (s) avant la tentative n° `attempt` (à partir de 0).
static func delay_for(attempt: int) -> float:
	return DELAYS_S[clampi(attempt, 0, DELAYS_S.size() - 1)]

## Reste-t-il du temps pour retenter, `elapsed_s` secondes après la coupure ?
static func has_time(elapsed_s: float) -> bool:
	return elapsed_s < WINDOW_S

## Cette fermeture justifie-t-elle de reconnecter ? Pas une fermeture voulue ni un refus du serveur.
static func close_is_recoverable(code: int) -> bool:
	return not NO_RETRY_CLOSE_CODES.has(code)

## Ce refus d'authentification pendant la reprise vaut-il un nouvel essai ?
static func auth_error_retryable(reason: String) -> bool:
	return RETRYABLE_AUTH_ERRORS.has(reason)

## Peut-on reprendre sans mot de passe ? Seulement avec un jeton de l'appareil (« Se souvenir de moi » coché à la connexion).
static func can_resume(has_token: bool) -> bool:
	return has_token

## Le message affiché en haut de l'écran pour cet état (rien pour IDLE).
static func status_text(state: int, has_token: bool) -> String:
	match state:
		State.RECONNECTING:
			return "Connexion perdue — reconnexion…"
		State.LOST:
			if has_token:
				return "Connexion perdue — relance le jeu pour te reconnecter."
			return "Connexion perdue. Coche « Se souvenir de moi » à la connexion pour revenir automatiquement."
	return ""
