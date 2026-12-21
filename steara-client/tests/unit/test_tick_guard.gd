extends GutTest
## Un `removed` arrivé APRÈS l'`upsert` du même tick (créature passée d'une cellule à l'autre, un message par cellule) ne doit pas supprimer l'entité (09/11/2026).

func test_un_removed_sans_upsert_connu_s_applique() -> void:
	var guard := TickGuard.new()
	assert_true(guard.should_remove(10, 5))

func test_un_removed_du_meme_tick_qu_un_upsert_est_ignore() -> void:
	var guard := TickGuard.new()
	guard.note_upsert(10, 5)
	assert_false(guard.should_remove(10, 5), "changement de cellule : l'upsert de la nouvelle cellule est arrivé avant")

func test_un_removed_d_un_tick_plus_recent_s_applique() -> void:
	var guard := TickGuard.new()
	guard.note_upsert(10, 5)
	assert_true(guard.should_remove(10, 6), "vraie sortie de la vue, après la dernière mise à jour")

func test_un_removed_d_un_tick_plus_ancien_est_ignore() -> void:
	var guard := TickGuard.new()
	guard.note_upsert(10, 7)
	assert_false(guard.should_remove(10, 6))

func test_sans_tick_connu_on_retire_comme_avant() -> void:
	var guard := TickGuard.new()
	guard.note_upsert(10, 5)
	assert_true(guard.should_remove(10, TickGuard.NO_TICK), "retrait différé de la cinématique de mort : toujours appliqué")
	guard.note_upsert(11, TickGuard.NO_TICK)
	assert_true(guard.should_remove(11, 3))

func test_oublier_et_vider() -> void:
	var guard := TickGuard.new()
	guard.note_upsert(10, 5)
	guard.forget(10)
	assert_true(guard.should_remove(10, 5))
	guard.note_upsert(11, 5)
	guard.clear()
	assert_true(guard.should_remove(11, 5))
