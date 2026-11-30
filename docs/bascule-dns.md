# Bascule du DNS

Le WordPress reste la production jusqu'à la bascule. Dans l'ordre :

1. **Quelques jours avant** : baisser le TTL des enregistrements `www` et apex (300 s par exemple).
2. **Serveur prêt** (`deploy/README.md`) : `bootstrap-root.sh` lancé, `-T,18500` ajouté au
   réseau de NPM, premier déploiement fait par GitHub Actions. Le playbook vérifie lui-même que
   le conteneur répond et crée l'hôte NPM.
3. **Certificat** : celui déjà dans NPM, choisi par `npm_certificate_id` (ou trouvé tout seul
   s'il couvre `www.tutoriels-video.fr` et `tutoriels-video.fr`). Le déploiement l'associe à
   l'hôte avec SSL forcé, HTTP/2 et HSTS. Vérifier dans le rapport « Ce qui a changé dans NPM »
   qu'aucun avertissement ne dit « served in HTTP only ».
4. **Récupérer par FTP** ce que le pare-feu de l'hébergement actuel bloque :
   `wp-content/uploads/2011/08/logo_tutoriel_suphp_securite.png` (voir « Points connus » dans le README).
5. **Tester le nouveau serveur sans toucher au DNS**, en forçant l'adresse, pour `www` et pour
   l'apex :
   ```bash
   curl -sI --resolve www.tutoriels-video.fr:443:<IP du serveur> https://www.tutoriels-video.fr/
   ```
   puis ouvrir quelques pages de la même façon (ou une entrée dans `/etc/hosts`).
6. **Basculer** les enregistrements DNS (et vérifier le mode proxy si Cloudflare reste devant :
   en « Full (strict) », il faut le certificat sur NPM).
7. **Juste après**, contre la production :
   ```bash
   docker compose run --rm web npm run verify -- --nginx https://www.tutoriels-video.fr
   ```
8. **Search Console** : soumettre à nouveau `https://www.tutoriels-video.fr/sitemap_index.xml`,
   et surveiller le rapport « Pages » (404, « Explorée, actuellement non indexée »).
9. **Pendant 2 à 3 semaines** : regarder les 404 dans les logs du conteneur, sous
   `tutoriels-video` (`journalctl --user -u tutoriels-video-nginx --since -1d | grep '" 404 '`)
   pour rattraper une ancienne URL oubliée (une règle dans `deploy/nginx/site.conf`).
10. **Une fois le tout stable** : résilier l'ancien hébergement. HSTS est déjà actif depuis la
    bascule (NPM, 2 ans) : les navigateurs venus depuis n'accepteront plus que le HTTPS.
