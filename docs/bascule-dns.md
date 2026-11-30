# Bascule du DNS

Le WordPress reste la production jusqu'à la bascule. Dans l'ordre :

1. **Quelques jours avant** : baisser le TTL des enregistrements `www` et apex (300 s par exemple).
2. **Serveur prêt** : config Nginx installée (`nginx -t`), premier déploiement fait par GitHub
   Actions, certificat TLS obtenu pour `tutoriels-video.fr` et `www.tutoriels-video.fr`. Sans le
   DNS, le défi HTTP de Let's Encrypt échoue : prendre le défi DNS, ou copier le certificat actuel.
3. **Récupérer par FTP** ce que le pare-feu de l'hébergement actuel bloque :
   `wp-content/uploads/2011/08/logo_tutoriel_suphp_securite.png` (voir « Points connus » dans le README).
4. **Tester le nouveau serveur sans toucher au DNS**, en forçant l'adresse :
   ```bash
   curl -sI --resolve www.tutoriels-video.fr:443:<IP du serveur> https://www.tutoriels-video.fr/
   ```
   puis ouvrir quelques pages de la même façon (ou une entrée dans `/etc/hosts`).
5. **Basculer** les enregistrements DNS (et vérifier le mode proxy si Cloudflare reste devant).
6. **Juste après**, contre la production :
   ```bash
   docker compose run --rm web npm run verify -- --nginx https://www.tutoriels-video.fr
   ```
7. **Search Console** : soumettre à nouveau `https://www.tutoriels-video.fr/sitemap_index.xml`,
   et surveiller le rapport « Pages » (404, « Explorée, actuellement non indexée »).
8. **Pendant 2 à 3 semaines** : regarder les 404 dans les logs Nginx
   (`awk '$9 == 404 {print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -50`)
   pour rattraper une ancienne URL oubliée (une règle dans `deploy/nginx/site.conf`).
9. **Une fois le HTTPS stable** : passer HSTS à un an
   (`max-age=31536000` dans `deploy/nginx/headers.conf`), puis résilier l'ancien hébergement.
