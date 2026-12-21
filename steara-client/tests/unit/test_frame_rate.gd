extends GutTest
## Plafond d'images par seconde : règles pures de `FrameRate` (choix, plafond moteur, infobulle).

func test_chaque_choix_donne_son_plafond() -> void:
	assert_eq(FrameRate.cap_for("30"), 30)
	assert_eq(FrameRate.cap_for("60"), 60)
	assert_eq(FrameRate.cap_for("max"), 0, "0 = aucun plafond pour le moteur")
	assert_eq(FrameRate.cap_for("inconnu"), 0)
	assert_true(FrameRate.is_valid("30"))
	assert_false(FrameRate.is_valid("144"))
	assert_ne(FrameRate.hint_for("30"), "")
	assert_eq(FrameRate.hint_for("inconnu"), "")
