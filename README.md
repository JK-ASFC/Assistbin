# Assistbin

Site statique pour concevoir les plans techniques d'une maison : vidéosurveillance, alarme, électricité, home cinéma, baie serveur et Home Assistant, avec budget.

En ligne : https://jk-asfc.github.io/Assistbin/

## Lancer en local

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Aucune compilation.

## Organisation

- `js/plan.js` : éditeur de plan, champs de vision, câblage
- `js/logic.js` : propositions d'implantation, circuits et tableau NF C 15-100, nomenclatures
- `js/pages/` : un fichier par onglet (`trade.js` regroupe vidéo, alarme, électricité et Home Assistant)
- `js/data/catalog.js` : produits et prix indicatifs, à compléter librement
- `js/data/rack-devices.json` et `img/rack/` : équipements réseau et photos avant/arrière

## Sources

Photos et caractéristiques des équipements réseau : [NetBox Device Type Library](https://github.com/netbox-community/devicetype-library), licence CC0. Bibliothèques incluses : three.js (MIT), PDF.js (Apache 2.0), police Archivo (OFL).

Les prix sont indicatifs. Les études électriques doivent être validées par un professionnel qualifié et le Consuel.
