---
slug: "dicom2fhir-fr"
locale: "fr"
title: "DICOM2FHIR Explorer"
status: "in-progress"
proof: "Montre que des données médicales sensibles peuvent être contrôlées et converties sans quitter la machine de l'utilisateur."
summary: "Déposez un dossier de fichiers DICOM dans le navigateur : l'outil y cherche les données identifiantes (règles inspirées de DICOM PS3.15, reliées aux 18 identifiants HIPAA Safe Harbor), puis transforme les métadonnées en Bundle FHIR R4 validé. Les fichiers ne quittent jamais la machine. Projet de démonstration, pas un dispositif médical."
figures:
  - value: "38/40"
    label: "Bundles acceptés, chacun dès la première proposition"
  - value: "0"
    label: "fichier DICOM envoyé au serveur, par conception"
links:
  - label: "Code sur GitHub"
    href: "https://github.com/nangui/dicom2fhir"
source: "~/Dev/dicom2fhir/README.md"
order: 3
---
