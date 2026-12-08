---
slug: "form2fhir-fr"
locale: "fr"
title: "Form2FHIR"
status: "live"
proof: "Montre que je sais confier un standard médical à une IA sans perdre la conformité : un validateur a le dernier mot."
summary: "Un agent IA (API Claude) transforme un formulaire clinique vierge (texte, PDF ou capture d'écran) en Questionnaire FHIR R4 codé en LOINC. Il se corrige jusqu'à ce que la validation $validate de HAPI FHIR passe : le modèle propose, le validateur décide. Démonstration uniquement, pas un dispositif médical."
figures:
  - value: "5/5"
    label: "formulaires valides"
  - value: "21,8 s"
    label: "temps médian par formulaire"
  - value: "78 %"
    label: "codes LOINC justes : 35 sur 45, dont 1 faux"
  - value: "≈ 0,38 $"
    label: "coût total de l'évaluation sur 5 formulaires"
links:
  - label: "Démo en ligne"
    href: "https://form2fhir.vercel.app"
  - label: "Code sur GitHub"
    href: "https://github.com/nangui/form2fhir"
source: "~/Dev/form2fhir/README.md"
order: 1
---
