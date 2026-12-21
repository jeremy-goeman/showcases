extends GutTest
## Reconnexion automatique : règles pures de `ReconnectPolicy` (délais, fenêtre de grâce, codes de fermeture, messages d'état).

func test_les_delais_montent_puis_se_stabilisent() -> void:
	assert_eq(ReconnectPolicy.delay_for(0), 0.0, "la première tentative est immédiate")
	assert_eq(ReconnectPolicy.delay_for(1), 1.0)
	assert_eq(ReconnectPolicy.delay_for(4), 5.0)
	assert_eq(ReconnectPolicy.delay_for(99), 5.0, "la dernière valeur se répète")
	assert_eq(ReconnectPolicy.delay_for(-3), 0.0)

func test_on_insiste_pendant_la_fenetre_de_grace_du_serveur() -> void:
	assert_true(ReconnectPolicy.has_time(0.0))
	assert_true(ReconnectPolicy.has_time(59.9))
	assert_false(ReconnectPolicy.has_time(60.0))
	assert_false(ReconnectPolicy.has_time(500.0))

func test_une_fermeture_voulue_ou_refusee_ne_declenche_pas_de_reconnexion() -> void:
	for code in [1000, 1008, 4001, 4002]:
		assert_false(ReconnectPolicy.close_is_recoverable(code), str(code))
	for code in [0, 1001, 1006, 1011]:
		assert_true(ReconnectPolicy.close_is_recoverable(code), str(code))

func test_seul_un_deja_connecte_se_retente() -> void:
	assert_true(ReconnectPolicy.auth_error_retryable("already_connected"))
	assert_false(ReconnectPolicy.auth_error_retryable("session_expired"))
	assert_false(ReconnectPolicy.auth_error_retryable("too_many_attempts"))

func test_les_messages_d_etat() -> void:
	assert_eq(ReconnectPolicy.status_text(ReconnectPolicy.State.IDLE, true), "")
	assert_string_contains(ReconnectPolicy.status_text(ReconnectPolicy.State.RECONNECTING, true), "reconnexion")
	assert_string_contains(ReconnectPolicy.status_text(ReconnectPolicy.State.LOST, true), "relance le jeu")
	assert_string_contains(ReconnectPolicy.status_text(ReconnectPolicy.State.LOST, false), "Se souvenir de moi")
