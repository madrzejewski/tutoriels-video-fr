---
title: "Comment se connecter en SSH sans mot de passe"
description: "Se connecter en SSH sans mot de passe avec une clé ed25519 : ssh-keygen, ssh-copy-id, ssh-agent, fichier ~/.ssh/config et désactivation des mots de passe."
date: 2012-04-08T11:15:26Z
updated: 2026-11-30T08:48:53Z
categories: ["serveur_dedie"]
image: {"src":"/wp-content/uploads/2012/04/lock-ssh-key-tuto.jpg","width":1140,"height":286,"alt":"illustration clé ssh tuto"}
archive: "/wp-content/uploads/2026/11/archive-connexion-ssh-sans-mot-passe-keygen-original.html"
aiUpdate: true
wpId: 1782
---
<aside class="update-note" data-pagefind-ignore=""><p>Article mis à jour le 30 novembre 2026 avec l’aide d’une IA. Il avait été publié le 8 avril 2012 : les commandes, les paquets et les outils ont été revus pour coller à ce qu’on trouve aujourd’hui. L’ancienne version est toujours disponible si vous voulez comparer : <a href="/wp-content/uploads/2026/11/archive-connexion-ssh-sans-mot-passe-keygen-original.html">télécharger l’article original</a>.</p></aside>

SSH permet de se connecter à une machine distante de manière sécurisée, grâce à la cryptographie asymétrique. Les administrateurs système l’utilisent partout, parce qu’il est simple à mettre en place et qu’il fait beaucoup de choses.

Par défaut, on s’authentifie avec un mot de passe. Avec un seul serveur, ça reste supportable. Dès qu’on a plusieurs machines et des scripts qui doivent s’y connecter tout seuls, ça se complique pour deux raisons : un mot de passe se « scripte » mal, et le mettre en dur dans un script n’a rien de sécurisé. Et un serveur qui accepte les mots de passe reste exposé à la force brute.

Dans ce tutoriel, on met en place un **système de clé publique / clé privée** pour se **connecter sans mot de passe, de manière sécurisée**.

## Ce qui a changé depuis 2012

- on génère maintenant des clés **ed25519** plutôt que RSA : plus courtes, plus rapides, et c’est le type par défaut des versions récentes d’OpenSSH ;
- `ssh-copy-id` envoie la clé sur le serveur en une commande, au lieu de passer par `scp` puis `cat` ;
- le fichier côté serveur s’appelle `authorized_keys`. Le nom `authorized_keys2` que j’utilisais à l’époque est un reste des vieilles versions d’OpenSSH ;
- la commande `ssh-agent add` de l’article d’origine était fausse : c’est `ssh-add` qui ajoute une clé à l’agent. Et sur la plupart des bureaux Linux et sur macOS, un agent tourne déjà ;
- Windows 10 et 11 fournissent les commandes `ssh` et `ssh-keygen` d’origine.

## Génération des clés

La première étape consiste à générer la paire de clés, une publique et une privée. Connectez-vous sur votre poste de travail avec votre utilisateur habituel, ouvrez un terminal et tapez :

```bash title="Génération des clés SSH"
ssh-keygen -t ed25519 -C "moi@mon-poste"
```

Le `-C` ajoute un commentaire à la clé, pratique pour savoir plus tard d’où elle vient. On vous demande ensuite deux choses :

- _Enter file in which to save the key_ : le nom du fichier de la clé privée. Si c’est votre première clé, gardez le choix par défaut. Si un fichier `id_ed25519` existe déjà, SSH vous le signale ;
- _Enter passphrase (empty for no passphrase)_ : la **passphrase** chiffre la clé privée, pour qu’elle soit inutilisable si on vous la vole. Sur un poste de travail, mettez-en une, l’agent SSH vous évitera de la retaper à chaque connexion (voir plus bas). Une clé sans passphrase se justifie surtout pour un script automatique, et dans ce cas on limite ce qu’elle a le droit de faire sur le serveur.

Si tout se passe bien, une « randomart image » s’affiche, un petit dessin qui représente votre clé. Vous avez maintenant deux nouveaux fichiers :

- `~/.ssh/id_ed25519` : la clé privée, qui doit absolument rester secrète et ne quitte jamais votre poste ;
- `~/.ssh/id_ed25519.pub` : la clé publique, celle qu’on envoie sur le serveur.

## Envoi de la clé publique sur le serveur

Pour que l’identification fonctionne, la clé publique doit être sur le serveur, et la clé privée reste sur votre poste.

<figure class="wp-figure aligncenter"><img src="/wp-content/uploads/2012/04/ssh_schema_cle.png" alt="Explication du système de clé SSH" width="658" height="132" srcset="/wp-content/uploads/2012/04/ssh_schema_cle.png 658w, /wp-content/uploads/2012/04/ssh_schema_cle-300x60.png 300w, /wp-content/uploads/2012/04/ssh_schema_cle-560x112.png 560w" sizes="(max-width: 658px) 100vw, 658px" loading="lazy" decoding="async"><figcaption>Explication du système de clé SSH</figcaption></figure>

Le plus simple est `ssh-copy-id`. Il se connecte avec votre mot de passe une dernière fois, ajoute la clé à la fin du fichier `~/.ssh/authorized_keys` de l’utilisateur distant (sans écraser les clés déjà présentes) et règle les droits :

```bash title="Envoi de la clé publique"
ssh-copy-id -i ~/.ssh/id_ed25519.pub utilisateur@ip-du-serveur
# si SSH écoute sur un autre port
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 2222 utilisateur@ip-du-serveur
```

Sur Windows, `ssh-copy-id` n’existe pas. On fait la même chose à la main depuis PowerShell :

```bash title="Envoi de la clé depuis PowerShell"
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh utilisateur@ip-du-serveur "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Connectez-vous ensuite normalement avec `ssh utilisateur@ip-du-serveur` : aucun mot de passe ne doit être demandé (seulement la passphrase de la clé, si vous en avez mis une). Si un mot de passe est encore demandé, c’est presque toujours un problème de droits côté serveur : SSH ignore la clé si `~/.ssh` ou `authorized_keys` sont modifiables par d’autres utilisateurs. Il faut `700` sur le dossier et `600` sur le fichier.

## Désactiver les mots de passe sur le serveur

Une fois que la connexion par clé marche pour tous les utilisateurs qui en ont besoin, on peut interdire les mots de passe. Plus rien à deviner pour les robots qui tentent la force brute. Sur le serveur, créez un fichier dans `/etc/ssh/sshd_config.d/` :

```bash title="/etc/ssh/sshd_config.d/cles.conf"
PasswordAuthentication no
KbdInteractiveAuthentication no
```

Puis `sshd -t` pour vérifier et `systemctl reload ssh`. Gardez une session ouverte pendant le test, et vérifiez qu’une nouvelle connexion passe bien avant de fermer la première. Le reste de la configuration de SSH est dans [le premier épisode de la série serveur dédié](/se-connecter-en-ssh-a-un-serveur-dedie-ov/).

## Passphrase et ssh-agent

Si vous avez mis une passphrase, SSH vous la demande à chaque connexion. L’agent SSH la garde en mémoire pour vous pendant la session. Sur GNOME, KDE ou macOS, il tourne déjà : la passphrase est demandée une fois, puis plus rien. Sur un serveur ou dans un terminal sans agent, on le lance et on lui donne la clé :

```bash title="Lancer ssh-agent et ajouter la clé"
eval "$(ssh-agent)"
ssh-add ~/.ssh/id_ed25519
```

Pour que la clé soit ajoutée à l’agent automatiquement à la première utilisation, ajoutez `AddKeysToAgent yes` dans votre `~/.ssh/config`.

## Bonus

Pour lister les clés gérées par ssh-agent :

```bash title="Lister les clés de l'agent"
ssh-add -l
```

Pour retirer toutes les clés de l’agent :

```bash title="Retirer toutes les clés"
ssh-add -D
```

Pour retirer une clé précise :

```bash title="Retirer une clé"
ssh-add -d ~/.ssh/id_ed25519
```

Si SSH n’écoute pas sur le port 22 sur votre serveur, il faut préciser le port avec `-p` à chaque connexion. Pas très pratique. Le fichier `~/.ssh/config` de votre poste permet de donner un petit nom au serveur, avec son port, son utilisateur et sa clé :

```bash title="~/.ssh/config"
Host serveur1
    HostName nom-de-domaine-du-serveur.fr
    Port 2222
    User utilisateurServeur
    IdentityFile ~/.ssh/id_ed25519
    AddKeysToAgent yes
```

Il ne reste plus qu’à taper :

```bash title="Connexion avec l'alias"
ssh serveur1
```

Ce petit nom marche aussi avec `scp`, `rsync` et `sftp`. Pour aller encore plus loin, OpenSSH sait utiliser une clé de sécurité matérielle FIDO2 (type YubiKey) avec `ssh-keygen -t ed25519-sk` : la clé privée ne peut alors pas être copiée hors de l’appareil.

Les clés SSH sont aussi la base de l’automatisation : c’est avec elles qu’Ansible se connecte aux serveurs pour les configurer. J’ai raconté comment j’ai [industrialisé une flotte de serveurs Linux avec Ansible](https://madrzejewski.com/projets/flotte-nextcloud-ansible/), pour l’offre Nextcloud d’un hébergeur.

_(Image à la une)_
