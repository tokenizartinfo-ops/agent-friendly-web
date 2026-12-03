"""One bounded, exact JSON member; never extracts files or executes archive code."""
import io, json, sys, zipfile
try:
    name = sys.argv[1]
    if len(sys.argv) != 2 or name not in ('afw-finite-private-draft-result.json', 'afw-qa-closed-custody-result.json'):
        raise ValueError()
    raw = sys.stdin.buffer.read(1048577)
    if not 1 <= len(raw) <= 1048576:
        raise ValueError()
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        members = archive.infolist()
        if len(members) != 1 or members[0].filename != name or members[0].flag_bits & 1 or not 2 <= members[0].file_size <= 262144:
            raise ValueError()
        data = archive.read(members[0])
    if len(data) > 262144:
        raise ValueError()
    def unique(items):
        out = {}
        for key, value in items:
            if key in out:
                raise ValueError()
            out[key] = value
        return out
    value = json.loads(data.decode('utf-8'), object_pairs_hook=unique)
    if not isinstance(value, dict):
        raise ValueError()
    sys.stdout.write(json.dumps(value, separators=(',', ':'), ensure_ascii=True))
except Exception:
    sys.stderr.write('Finite evidence artifact unavailable\n')
    sys.exit(1)
