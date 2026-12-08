---
slug: "form2fhir-en"
locale: "en"
title: "Form2FHIR"
status: "live"
proof: "Shows I can hand a medical standard to an AI without losing compliance: a validator has the last word."
summary: "An AI agent (Claude API) turns a blank clinical form (text, PDF or screenshot) into a FHIR R4 Questionnaire coded in LOINC. It keeps correcting itself until HAPI FHIR $validate passes: the model proposes, the validator decides. Demo only, not a medical device."
figures:
  - value: "5/5"
    label: "valid forms"
  - value: "21.8 s"
    label: "median time per form"
  - value: "78%"
    label: "correct LOINC codes: 35 of 45, 1 wrong"
  - value: "≈ $0.38"
    label: "total cost of the evaluation on 5 forms"
links:
  - label: "Live demo"
    href: "https://form2fhir.vercel.app"
  - label: "Code on GitHub"
    href: "https://github.com/nangui/form2fhir"
source: "~/Dev/form2fhir/README.md"
order: 1
---
