---
slug: "dicom2fhir-en"
locale: "en"
title: "DICOM2FHIR Explorer"
status: "in-progress"
proof: "Shows that sensitive medical data can be checked and converted without leaving the user's machine."
summary: "Drop a folder of DICOM files in your browser: the tool audits it for identifying data (rules inspired by DICOM PS3.15, mapped to the 18 HIPAA Safe Harbor identifiers), then turns the metadata into a validated FHIR R4 Bundle. The files never leave your machine. Demo project, not a medical device."
figures:
  - value: "38/40"
    label: "Bundles accepted, each on the first proposal"
  - value: "0"
    label: "DICOM files sent to the server, by design"
links:
  - label: "Code on GitHub"
    href: "https://github.com/nangui/dicom2fhir"
source: "~/Dev/dicom2fhir/README.md"
order: 3
---
