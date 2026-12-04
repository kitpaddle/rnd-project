"""Swedish translation helper for the YAML data.

  python scripts/i18n-tool.py export <file.yaml> [...]      -> prints JSON {file: {path: english}} for texts without sv
  python scripts/i18n-tool.py apply <translations.json>     -> inserts sv next to en, keeping the files' formatting

A text is any mapping with an `en` string. Paths look like `description.long` or `conclusions.worked[0].why`.
`sv` is inserted right after the `en` value (block style) or as `, sv: "..."` in a flow mapping `{ en: ... }`.
"""
import json
import sys

import yaml


def texts(node, path=''):
    """Yield (path, mapping_node, en_value_node) for every {en: ...} mapping without sv."""
    if isinstance(node, yaml.MappingNode):
        keys = {k.value: v for k, v in node.value}
        if 'en' in keys and isinstance(keys['en'], yaml.ScalarNode):
            if 'sv' not in keys:
                yield path, node, keys['en']
        for k, v in node.value:
            if k.value not in ('en', 'sv'):
                yield from texts(v, f'{path}.{k.value}' if path else k.value)
    elif isinstance(node, yaml.SequenceNode):
        for i, v in enumerate(node.value):
            yield from texts(v, f'{path}[{i}]')


def export(files):
    out = {}
    for f in files:
        root = yaml.compose(open(f, encoding='utf-8'))
        d = {p: v.value for p, m, v in texts(root) if v.value.strip()}
        if d:
            out[f.replace('\\', '/')] = d
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)


def sv_block(text, indent):
    pad = ' ' * indent
    if '\n' in text.strip('\n'):
        body = '\n'.join((pad + '  ' + l) if l.strip() else '' for l in text.rstrip('\n').split('\n'))
        return f'{pad}sv: |\n{body}\n'
    return f'{pad}sv: {json.dumps(text.strip(), ensure_ascii=False)}\n'


def apply(trfile):
    tr = json.load(open(trfile, encoding='utf-8'))
    for f, paths in tr.items():
        src = open(f, encoding='utf-8').read()
        root = yaml.compose(src)
        lines = src.split('\n')
        offs = [0]
        for l in lines:
            offs.append(offs[-1] + len(l) + 1)
        edits = []  # (char_pos, insert_text)
        for path, m, en in texts(root):
            if path not in paths:
                continue
            sv = paths[path]
            if m.flow_style:
                # { en: ..., } -> insert before the closing brace
                end = m.end_mark.index - 1
                while src[end] != '}':
                    end -= 1
                pre = src[:end].rstrip()
                edits.append((len(pre), f', sv: {json.dumps(sv.strip(), ensure_ascii=False)}'))
            else:
                key_col = m.start_mark.column if m.start_mark.line == en.start_mark.line else None
                # indentation of the `en:` key
                for k, v in m.value:
                    if k.value == 'en':
                        key_col = k.start_mark.column
                # insert after the en value: at the start of the line following its end
                end = en.end_mark
                pos = offs[end.line] if end.column == 0 else offs[end.line + 1]
                # block scalars end on the next line (column 0); keep trailing blank lines after our insert
                edits.append((pos, sv_block(sv, key_col)))
        for pos, txt in sorted(edits, reverse=True):
            src = src[:pos] + txt + src[pos:]
        yaml.safe_load(src)  # must still parse
        open(f, 'w', encoding='utf-8', newline='\n').write(src)
        print(f'{f}: {len(edits)} texts')


if __name__ == '__main__':
    if sys.argv[1] == 'export':
        sys.stdout.reconfigure(encoding='utf-8')
        export(sys.argv[2:])
    else:
        apply(sys.argv[2])
