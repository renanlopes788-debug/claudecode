"""Sintetiza o audiolivro por capítulo (Kokoro-82M ONNX).
Uso: python3 fala.py en|fr [chave ...]
Requer kokoro-v1.0.onnx e voices-v1.0.bin em $KOKORO_DIR (por omissão ./tts)."""
import json, os, re, subprocess, sys, tempfile
import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
from norma import norm

lang = sys.argv[1]
only = set(sys.argv[2:])
HERE = os.path.dirname(os.path.abspath(__file__))
KD = os.environ.get('KOKORO_DIR', os.path.join(HERE, 'tts'))
OUT = os.path.abspath(os.path.join(HERE, '..', '..', '..', f'audio-{lang}'))
os.makedirs(OUT, exist_ok=True)

CFG = {
    'en': dict(voice='bf_emma', code='en-gb', speed=0.98,
               book='OrbeTech Pipefitter\'s Manual', artist='OrbeTech'),
    'fr': dict(voice='ff_siwis', code='fr-fr', speed=0.97,
               book='OrbeTech, Manuel du tuyauteur', artist='OrbeTech'),
}[lang]

opts = ort.SessionOptions()
opts.intra_op_num_threads = int(os.environ.get('THREADS', '2'))
sess = ort.InferenceSession(os.path.join(KD, 'kokoro-v1.0.onnx'), opts,
                            providers=['CPUExecutionProvider'])
k = Kokoro.from_session(sess, os.path.join(KD, 'voices-v1.0.bin'))
SR = 24000

# pausas (antes, depois) em segundos por tipo de bloco
PAUSE = {'h1': (1.1, 0.7), 'h2': (0.7, 0.45), 'p': (0, 0.5), 'li': (0, 0.4),
         'box': (0.3, 0.6), 'fig': (0.3, 0.6)}


def chunks(t, n=280):
    """Divide por frases, depois por vírgulas, mantendo pedaços < n chars."""
    out, cur = [], ''
    for s in re.split(r'(?<=[.!?;:])\s+', t):
        if len(s) > n:
            parts = re.split(r'(?<=,)\s+', s)
        else:
            parts = [s]
        for p in parts:
            if cur and len(cur) + 1 + len(p) > n:
                out.append(cur); cur = p
            else:
                cur = (cur + ' ' + p).strip()
    if cur:
        out.append(cur)
    return out


def say(t):
    t = t.strip()
    if not re.search(r'\w', t):
        return np.zeros(0, np.float32)
    if not re.search(r'[.!?:;,]$', t):
        t += '.'
    a, _ = k.create(t, voice=CFG['voice'], speed=CFG['speed'], lang=CFG['code'])
    a = np.asarray(a, np.float32)
    # apara silêncio das pontas para controlar as pausas nós mesmos
    nz = np.where(np.abs(a) > 0.01)[0]
    if len(nz):
        a = a[max(0, nz[0] - 600): nz[-1] + 1200]
    return a


def sil(s):
    return np.zeros(int(SR * s), np.float32)


chap = json.load(open(os.path.join(HERE, f'capitulos.{lang}.json')))
for idx, c in enumerate(chap):
    if only and c['key'] not in only:
        continue
    title = norm(c['title'], lang)
    fn = f"{idx:02d} - {re.sub(r'[\\\\/:*?\"<>|]', '', c['title'])}.mp3"
    dst = os.path.join(OUT, fn)
    if os.path.exists(dst) and not only:
        continue
    parts = [sil(0.4), say(CFG['book'] + '.'), sil(0.8)]
    prev = None
    for kind, txt in c['blocks']:
        b, a = PAUSE.get(kind, (0, 0.45))
        if b:
            parts.append(sil(b))
        t = norm(txt, lang)
        cs = chunks(t)
        for j, ch in enumerate(cs):
            parts.append(say(ch))
            if j < len(cs) - 1:
                parts.append(sil(0.28))
        parts.append(sil(a))
    parts.append(sil(1.5))
    audio = np.concatenate(parts)
    audio = audio / max(1e-6, np.abs(audio).max()) * 0.89
    pcm = (audio * 32767).astype('<i2').tobytes()
    tmp = dst + '.part.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR),
                    '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11',
                    '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '56k',
                    '-metadata', f"title={c['title']}", '-metadata', f"album={CFG['book']}",
                    '-metadata', f"artist={CFG['artist']}", '-metadata', f'track={idx + 1}/{len(chap)}',
                    '-metadata', 'genre=Audiobook', '-metadata', f'language={lang}', tmp],
                   input=pcm, check=True)
    os.replace(tmp, dst)
    print(f'{fn}: {len(audio) / SR / 60:.1f} min', flush=True)
