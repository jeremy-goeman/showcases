extends GutTest
## Les heures régulières des ticks (TickClock) : la gigue du temps de calcul du serveur ne doit plus se voir dans les dates utilisées pour interpoler les positions.

const INTERVAL := 1000.0 / 15.0

func test_la_gigue_du_calcul_est_lissee() -> void:
	var clock := TickClock.new()
	var raw_spacing: Array[float] = []
	var smooth_spacing: Array[float] = []
	var previous_raw := 0.0
	var previous_smooth := 0.0
	# Dates reçues : début de tick régulier + durée de calcul qui varie de 3 à 25 ms.
	var compute_ms := [3.0, 25.0, 4.0, 18.0, 3.0, 22.0, 5.0, 15.0, 3.0, 24.0, 6.0, 20.0, 3.0, 17.0, 4.0, 23.0, 5.0, 19.0, 3.0, 21.0]
	for index in compute_ms.size():
		var tick := 100 + index
		var raw: float = 5_000_000.0 + tick * INTERVAL + float(compute_ms[index])
		var smooth := clock.stamp(tick, raw, INTERVAL)
		if index >= 10:   # la moyenne glissante a eu le temps de s'établir
			raw_spacing.append(raw - previous_raw)
			smooth_spacing.append(smooth - previous_smooth)
		previous_raw = raw
		previous_smooth = smooth
	assert_lt(_spread(smooth_spacing), 0.5 * _spread(raw_spacing), "l'espacement des dates est bien plus régulier")
	for spacing in smooth_spacing:
		assert_almost_eq(spacing, INTERVAL, 1.5)   # à ±1,5 ms d'un intervalle (contre ±11 ms sans lissage)

func _spread(values: Array[float]) -> float:
	return values.max() - values.min()

func test_les_dates_restent_dans_l_horloge_du_serveur() -> void:
	var clock := TickClock.new()
	var last := 0.0
	var raw := 0.0
	for tick in range(1, 400):
		raw = 9_000_000.0 + tick * INTERVAL + 12.0
		last = clock.stamp(tick, raw, INTERVAL)
	assert_almost_eq(last, raw, 1.0, "même moyenne que les dates reçues")

func test_sans_numero_de_tick_la_date_est_inchangee() -> void:
	var clock := TickClock.new()
	assert_eq(clock.stamp(TickGuard.NO_TICK, 1234.5, INTERVAL), 1234.5)
	assert_eq(clock.stamp(10, 777.0, 0.0), 777.0, "intervalle inconnu : date inchangée")

func test_le_premier_message_garde_sa_date() -> void:
	var clock := TickClock.new()
	assert_almost_eq(clock.stamp(50, 8000.0, INTERVAL), 8000.0, 0.0001)

func test_un_gros_saut_recale_la_base_d_un_coup() -> void:
	var clock := TickClock.new()
	for tick in range(1, 60):
		clock.stamp(tick, tick * INTERVAL, INTERVAL)
	# Le serveur a perdu 300 ms de temps de jeu (ré-ancrage) : les dates suivent aussitôt.
	var jumped := clock.stamp(60, 60 * INTERVAL + 300.0, INTERVAL)
	assert_almost_eq(jumped, 60 * INTERVAL + 300.0, 0.0001)

func test_une_deriv_lente_est_suivie() -> void:
	var clock := TickClock.new()
	var last := 0.0
	var raw := 0.0
	for tick in range(1, 800):
		raw = tick * INTERVAL + tick * 0.05   # l'horloge du serveur avance un peu plus vite que les ticks
		last = clock.stamp(tick, raw, INTERVAL)
	assert_almost_eq(last, raw, 2.0)
