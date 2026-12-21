class_name TickGuard
extends RefCounted
## Ordre des messages d'un même tick (09/11/2026). Le serveur envoie UN `world_update` par cellule, en messages séparés : une entité qui franchit une frontière de cellule
## reçoit un `removed` (ancienne cellule) et un `upsert` (nouvelle). Le contrat veut « tous les removed avant tous les upsert du tick » ; si l'`upsert` arrive en premier,
## le `removed` qui suit supprimait l'entité (et le lock de cible avec) jusqu'au tick suivant. Ce garde retient le dernier tick où chaque entité a été mise à jour :
## un `removed` du MÊME tick est périmé et doit être ignoré. EXCEPTION (11/2026) : le message personnel d'un changement d'abonnement n'a PAS de `tick` (`NO_TICK`) et ses `removed` sont toujours appliqués — sinon une créature mise à jour
## ce tick-là dans la zone quittée restait affichée pour toujours (« fantôme »). Pur : ne lit ni la scène ni le réseau.

const NO_TICK := -1

var _upsert_tick: Dictionary = {}   # id (int) -> dernier tick où l'entité a été mise à jour

func note_upsert(id: int, tick: int) -> void:
	if tick == NO_TICK:
		return
	_upsert_tick[id] = tick

## Faut-il appliquer ce `removed` ? Non si l'entité vient d'être mise à jour au même tick (ou plus tard) : elle a changé de cellule, elle n'est pas sortie de la vue.
func should_remove(id: int, tick: int) -> bool:
	if tick == NO_TICK or not _upsert_tick.has(id):
		return true
	return int(_upsert_tick[id]) < tick

func forget(id: int) -> void:
	_upsert_tick.erase(id)

func clear() -> void:
	_upsert_tick.clear()
