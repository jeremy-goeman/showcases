extends GutTest
## Couleur d'une barre de PV selon les PV restants.

func test_plein_vert_puis_jaune_orange_rouge() -> void:
	assert_eq(HealthColor.for_ratio(1.0), Color(0.3, 0.85, 0.3))
	assert_eq(HealthColor.for_ratio(0.76), Color(0.3, 0.85, 0.3), "la borne basse appartient à la couleur du dessus")
	assert_eq(HealthColor.for_ratio(0.6), Color(0.95, 0.85, 0.2))
	assert_eq(HealthColor.for_ratio(0.3), Color(0.95, 0.55, 0.15))
	assert_eq(HealthColor.for_ratio(0.15), Color(0.9, 0.3, 0.15))
	assert_eq(HealthColor.for_ratio(0.05), Color(0.85, 0.12, 0.12))

func test_hors_bornes_reste_une_couleur_valide() -> void:
	assert_eq(HealthColor.for_ratio(-1.0), Color(0.85, 0.12, 0.12))
	assert_eq(HealthColor.for_ratio(2.0), Color(0.3, 0.85, 0.3))
