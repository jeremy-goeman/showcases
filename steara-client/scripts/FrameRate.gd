class_name FrameRate
extends RefCounted
## Plafond d'images par seconde (06/11/2026) : un jeu qui tourne à 60 images/s sur un téléphone le chauffe et vide la batterie ; 30 suffit pour jouer. Le plafond ne change RIEN
## au jeu (le serveur reste l'autorité, les positions sont interpolées) : seulement la fluidité de l'affichage. Choix du joueur, sur PC comme sur téléphone. Pure.

const CHOICES: Array[Dictionary] = [
	{"id": "30", "label": "30", "cap": 30, "hint": "Économise la batterie et chauffe moins. Recommandé sur téléphone."},
	{"id": "60", "label": "60", "cap": 60, "hint": "Plus fluide ; consomme davantage de batterie."},
	{"id": "max", "label": "Maximum", "cap": 0, "hint": "Aucun plafond : le plus fluide possible (suit la fréquence de l'écran)."},
]
const DEFAULT_CHOICE := "max"

static func is_valid(choice_id: String) -> bool:
	for choice: Dictionary in CHOICES:
		if str(choice.id) == choice_id:
			return true
	return false

## Valeur à donner à `Engine.max_fps` (0 = pas de plafond). Choix inconnu : pas de plafond.
static func cap_for(choice_id: String) -> int:
	for choice: Dictionary in CHOICES:
		if str(choice.id) == choice_id:
			return int(choice.cap)
	return 0

static func hint_for(choice_id: String) -> String:
	for choice: Dictionary in CHOICES:
		if str(choice.id) == choice_id:
			return str(choice.hint)
	return ""
