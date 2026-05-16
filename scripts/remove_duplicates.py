#!/usr/bin/env python3
"""
Script pour supprimer les clés dupliquées dans i18n.ts
"""

import re

def remove_duplicate_keys_arabic(file_path):
    """Supprime les clés dupliquées dans la section arabe"""
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Trouver la section arabe
    ar_start = content.find('ar: {')
    ar_end = content.find('en: {', ar_start)
    
    if ar_start == -1 or ar_end == -1:
        print("Sections arabe ou anglaise non trouvées")
        return
    
    ar_section = content[ar_start:ar_end]
    
    # Trouver toutes les clés et leurs positions
    key_pattern = r'^\s+([a-zA-Z_][a-zA-Z0-9_.]*):\s*["\']'
    keys_seen = {}
    lines_to_remove = []
    
    for match in re.finditer(key_pattern, ar_section, re.MULTILINE):
        key = match.group(1)
        pos = match.start()
        
        # Calculer la position absolue
        abs_pos = ar_start + pos
        
        if key in keys_seen:
            # C'est un doublon - marquer pour suppression
            # Trouver la fin de cette ligne
            line_end = ar_section.find('\n', pos)
            if line_end == -1:
                line_end = len(ar_section)
            
            lines_to_remove.append((abs_pos, ar_start + line_end))
            print(f"Doublon trouvé: {key}")
        else:
            keys_seen[key] = abs_pos
    
    # Supprimer les lignes en partant de la fin pour préserver les positions
    lines_to_remove.sort(reverse=True)
    
    for start, end in lines_to_remove:
        content = content[:start] + content[end:]
    
    # Écrire le fichier corrigé
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"\n{len(lines_to_remove)} clés dupliquées supprimées")

if __name__ == '__main__':
    file_path = 'c:/centre-equestre-safi-VS/src/lib/i18n.ts'
    remove_duplicate_keys_arabic(file_path)
    print("\nNettoyage terminé!")
