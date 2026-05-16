#!/usr/bin/env python3
"""
Script pour compléter automatiquement les traductions dans i18n.ts
Basé sur le rapport docs/proofs/MISSING_TRANSLATIONS_REPORT.md
"""

import re

def read_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()

def write_file(path, content):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

def extract_french_keys(content):
    """Extrait toutes les clés de la section française"""
    fr_section = re.search(r'fr:\s*\{([^}]*translation:\s*\{)(.*?)\n\s*\}\s*\},', content, re.DOTALL)
    if not fr_section:
        return {}

    # Trouver la section translation dans fr
    trans_start = content.find('fr: {')
    trans_end = content.find('ar: {')
    fr_content = content[trans_start:trans_end]

    # Extraire toutes les clés (y compris les objets imbriqués comme modals)
    keys = {}
    # Pattern pour les clés simples: key: "value"
    simple_pattern = r'^\s+([a-zA-Z_][a-zA-Z0-9_]*):\s*["\'](.+?)["\'],'
    for match in re.finditer(simple_pattern, fr_content, re.MULTILINE):
        keys[match.group(1)] = match.group(2)

    # Pattern pour les objets imbriqués (modals)
    modal_pattern = r'modals:\s*\{([^}]+)\}'
    modal_match = re.search(modal_pattern, fr_content, re.DOTALL)
    if modal_match:
        modal_content = modal_match.group(1)
        for match in re.finditer(r'([a-zA-Z_][a-zA-Z0-9_]*):\s*["\'](.+?)["\'],?', modal_content):
            keys[f'modals.{match.group(1)}'] = match.group(2)

    return keys

def get_language_bounds(content):
    """Retourne les positions de début et fin de chaque langue"""
    langs = ['fr', 'ar', 'en', 'es', 'de', 'it']
    bounds = {}

    for i, lang in enumerate(langs):
        pattern = rf'^  {lang}: \{{'
        match = re.search(pattern, content, re.MULTILINE)
        if match:
            start = match.start()
            # La fin est le début de la prochaine langue ou la fin du bloc resources
            if i + 1 < len(langs):
                next_lang = langs[i + 1]
                next_pattern = rf'^  {next_lang}: \{{'
                next_match = re.search(next_pattern, content, re.MULTILINE)
                end = next_match.start() if next_match else len(content)
            else:
                # Pour 'it', chercher la fin du bloc resources
                end_pattern = r'\n\};'
                end_match = re.search(end_pattern, content[start:])
                end = start + end_match.start() if end_match else len(content)
            bounds[lang] = (start, end)

    return bounds

def find_missing_keys(fr_keys, lang_content):
    """Trouve les clés manquantes dans une langue"""
    missing = []
    for key in fr_keys:
        # Chercher la clé dans le contenu de la langue
        if key.startswith('modals.'):
            # Clé imbriquée
            modal_key = key.split('.')[1]
            if f'{modal_key}:' not in lang_content:
                missing.append(key)
        else:
            if f'{key}:' not in lang_content:
                missing.append(key)
    return missing

# Lecture du fichier
content = read_file('c:/centre-equestre-safi-VS/src/lib/i18n.ts')
fr_keys = extract_french_keys(content)
bounds = get_language_bounds(content)

print(f"Clés françaises trouvées: {len(fr_keys)}")
print(f"\nLimites des langues:")
for lang, (start, end) in bounds.items():
    print(f"  {lang}: {start}-{end}")

# Pour chaque langue (sauf français), trouver les clés manquantes
for lang in ['en', 'ar', 'es', 'de', 'it']:
    if lang in bounds:
        start, end = bounds[lang]
        lang_content = content[start:end]
        missing = find_missing_keys(fr_keys, lang_content)
        print(f"\n{lang}: {len(missing)} clés manquantes")
        if missing:
            print(f"  Exemples: {missing[:5]}")

print("\nAnalyse terminée. Le rapport complet est dans docs/proofs/MISSING_TRANSLATIONS_REPORT.md")
