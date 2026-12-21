extends GutTest
## Message « Connexion instable… » : règles pures de `ConnectionQuality` (fenêtre de mesures, médiane, seuil, délai entre deux messages).

func _samples(values: Array) -> Array[float]:
	var list: Array[float] = []
	for value: Variant in values:
		list.append(float(value))
	return list

func test_les_mesures_sont_bornees_a_la_fenetre() -> void:
	var samples := _samples([])
	for ms in [10, 20, 30, 40, 50]:
		samples = ConnectionQuality.with_sample(samples, float(ms))
	assert_eq(samples, _samples([30, 40, 50]))

func test_la_mediane_lisse_et_vaut_zero_sans_mesure() -> void:
	assert_eq(ConnectionQuality.smoothed(_samples([])), 0.0)
	assert_almost_eq(ConnectionQuality.smoothed(_samples([150, 60, 90])), 90.0, 0.01, "valeur du milieu, quel que soit l'ordre")
	assert_almost_eq(ConnectionQuality.smoothed(_samples([60, 100])), 80.0, 0.01, "deux mesures : leur milieu")

func test_mauvais_seulement_au_dessus_de_100_ms() -> void:
	assert_false(ConnectionQuality.is_bad(100.0))
	assert_true(ConnectionQuality.is_bad(100.5))
	assert_false(ConnectionQuality.is_bad(40.0))

func test_pas_de_message_sans_fenetre_pleine() -> void:
	assert_false(ConnectionQuality.should_warn(_samples([500, 500]), 10.0, -1.0), "deux mesures ne suffisent pas")

func test_une_pointe_isolee_ne_previent_pas() -> void:
	assert_false(ConnectionQuality.should_warn(_samples([40, 600, 40]), 10.0, -1.0))

func test_connexion_mauvaise_previent_la_premiere_fois() -> void:
	assert_true(ConnectionQuality.should_warn(_samples([180, 200, 190]), 10.0, -1.0))

func test_un_message_au_plus_toutes_les_3_minutes() -> void:
	var bad := _samples([180, 200, 190])
	assert_false(ConnectionQuality.should_warn(bad, 100.0, 10.0), "90 s après le dernier : trop tôt")
	assert_false(ConnectionQuality.should_warn(bad, 189.9, 10.0), "juste avant les 180 s")
	assert_true(ConnectionQuality.should_warn(bad, 190.0, 10.0), "180 s écoulées")

func test_le_texte_donne_le_ping() -> void:
	assert_eq(ConnectionQuality.message(183.4), "Connexion instable… (ping : 183 ms)")
