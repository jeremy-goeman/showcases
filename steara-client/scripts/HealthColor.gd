class_name HealthColor
extends RefCounted
## Couleur d'une barre de PV selon la part de PV restante (pure, testable) : vert, jaune, orange, rouge-orangé, rouge vif.
## Partagée par la page Groupe et la barre au-dessus des autres héros (19/12/2026 : celle-ci restait toujours verte).

const STEPS := [
	[0.76, Color(0.3, 0.85, 0.3)],    # >= 76 % : vert
	[0.51, Color(0.95, 0.85, 0.2)],   # >= 51 % : jaune
	[0.26, Color(0.95, 0.55, 0.15)],  # >= 26 % : orange
	[0.11, Color(0.9, 0.3, 0.15)],    # >= 11 % : rouge-orangé
	[0.0, Color(0.85, 0.12, 0.12)],   # sinon : rouge vif
]

static func for_ratio(ratio: float) -> Color:
	for step: Array in STEPS:
		if ratio >= float(step[0]):
			return step[1]
	return STEPS[STEPS.size() - 1][1]
