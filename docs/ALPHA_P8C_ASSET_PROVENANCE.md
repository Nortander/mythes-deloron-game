# Parchemin vertical Campagnes — provenance P8C

Daddy a explicitement demandé pendant P8C de créer l’asset vertical manquant à partir du visuel. Cette demande complète la commande initiale, qui interdisait une génération non demandée.

- Asset livré : `assets/icones/ICONE_PARCHEMIN_CAMPAGNES_P8C.png`.
- Génération intégrée `image_gen`, fond transparent ; copie finale dans le workspace G. Aucun remplacement de l’original horizontal.
- 1044 × 1507, alpha 0–255 ; SHA-256 `e5522c8e19ce4f6f3351c007e85fa6d10982677c15e5fac72bf2f2ee7a19673b`.
- Références : `ICONE_BULLE_TEXTE_2.png` pour la matière et le cadre ; premier écran de la maquette PDF pour la composition verticale.
- Consommation : bordure à neuf zones dans `campagnes.css`, conservant les angles aux deux hauteurs du panneau. Texte et narrateur restent des éléments indépendants.

Prompt utilisé :

> Create ONE new production game UI asset, a blank VERTICAL parchment panel matching the parchment in reference 2 (left narrative panel of the Campaigns screen). Reference 1 is only the exact parchment material and ornate beveled bronze-gold border style to match. The new panel must be frontal, vertically rectangular with clipped/chamfered corners, about width:height 430:620, no perspective; warm light tan aged parchment with a large calm smooth readable central field; thin finely engraved, softly luminous antique gold double rim with subtle bevel and small restrained corner ornaments, matching reference 1. Absolutely NO speech bubble point, no tail, no portrait, no narrator frame, no label plaque, no text, no writing, no symbols, no buttons, no background scene. The panel should occupy about 96 percent of the canvas with a narrow genuinely transparent outer margin. Outside the panel alpha transparent, inside opaque parchment. Entire border visible and uncut; preserve clean straight middle edges so the asset can be used as a nine-slice panel for two heights in an HTML game. This is a new separate asset; do not copy any contents of the reference screenshot other than the blank parchment's style and shape.

Le reste des 49 médias Campagnes provient des assets existants, conservés sans modification de pixels. La fresque et Lena ont été copiées à l’identique depuis le triage vers `assets/menu`. Les empreintes, dimensions, alpha et nombres d’images sont consignés dans `ALPHA_P8C_MEDIA_MANIFEST.json` ; aucun dossier de triage n’est admis globalement dans l’allowlist.
