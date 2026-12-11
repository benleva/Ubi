#!/usr/bin/env python3
"""Video di spiegazione degli esercizi base di Ubi Sport: omino stilizzato animato (OpenCV + ffmpeg).
Uso: python3 video/sorgenti/sport_esercizi.py [nome ...]   -> video/sport/<nome>.mp4"""
import math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W = H = 720
FPS = 30
SEC = 10
FLOOR = 560
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
FONTR = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
ORANGE = (59, 116, 232)    # BGR di #e8743b
WHITE = (255, 255, 255)
BODY = (255, 255, 255)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sport')

S = 0.75
def T(p): return (360 + (p[0] - 360) * S, FLOOR - (FLOOR - p[1]) * S)

def pol(p, L, deg):
    a = math.radians(deg); return (p[0] + L * math.cos(a), p[1] + L * math.sin(a))

def ik(a, b, l1, l2, sign=1):
    """gomito/ginocchio tra a e b (due segmenti l1, l2); sign sceglie il lato verso cui piega."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(1e-6, min(math.hypot(dx, dy), l1 + l2 - 1e-3))
    ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    ang = math.atan2(dy, dx) + sign * math.acos(max(-1, min(1, ca)))
    return (a[0] + l1 * math.cos(ang), a[1] + l1 * math.sin(ang))

def smooth(t): return (1 - math.cos(2 * math.pi * t)) / 2   # 0 -> 1 -> 0 in un ciclo

def bg(title, sub, tip):
    im = Image.new('RGB', (W, H))
    px = np.zeros((H, W, 3), np.uint8)
    top, bot = np.array([18, 55, 42]), np.array([31, 107, 78])
    for y in range(H): px[y, :] = (top + (bot - top) * y / H)
    im = Image.fromarray(px); d = ImageDraw.Draw(im)
    d.rectangle([0, FLOOR + 22, W, H], fill=(14, 40, 31)); d.rectangle([0, FLOOR + 20, W, FLOOR + 24], fill=(232, 116, 59))
    f1, f2, f3 = ImageFont.truetype(FONT, 44), ImageFont.truetype(FONTR, 26), ImageFont.truetype(FONTR, 24)
    d.text((36, 30), title, font=f1, fill=(255, 255, 255)); d.text((36, 88), sub, font=f2, fill=(255, 190, 150))
    d.text((36, FLOOR + 40), tip, font=f3, fill=(234, 246, 238))
    d.text((36, H - 40), 'Allenati secondo le tue condizioni · Ubi Sport · ubipin.it', font=ImageFont.truetype(FONTR, 17), fill=(160, 200, 175))
    return cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)

def line(img, a, b, w=16, col=BODY):
    a, b, w = T(a), T(b), max(6, int(w * S))
    cv2.line(img, (int(a[0]), int(a[1])), (int(b[0]), int(b[1])), col, w, cv2.LINE_AA)
    for p in (a, b): cv2.circle(img, (int(p[0]), int(p[1])), w // 2, col, -1, cv2.LINE_AA)

def head(img, neck, ang):
    c = T(pol(neck, 46, ang)); r = int(36 * S); cv2.circle(img, (int(c[0]), int(c[1])), r, BODY, -1, cv2.LINE_AA); cv2.circle(img, (int(c[0]), int(c[1])), r, ORANGE, 4, cv2.LINE_AA)

def spine(img, hip, sh, arms, legs, head_ang):
    for a, b in legs: line(img, a, b, 18)
    line(img, hip, sh, 24); head(img, sh, head_ang)
    for a, b in arms: line(img, a, b, 14, ORANGE)

# ---------------------------------------------------------------- esercizi: ogni funzione disegna il frame a tempo t (0..1 = una ripetizione)
def squat(img, t):
    k = smooth(t); foot = (330, FLOOR)
    hip = (330 - 95 * k, FLOOR - 310 + 150 * k); knee = ik(hip, foot, 160, 160, -1)
    sh = pol(hip, 190, -90 + 38 * k); arm = pol(sh, 95, 80 - 80 * k); hand = pol(arm, 90, 80 - 80 * k)
    spine(img, hip, sh, [(sh, arm), (arm, hand)], [(hip, knee), (knee, foot), (foot, (foot[0] + 50, FLOOR))], -90 + 20 * k)

def affondi(img, t):
    k = smooth(t); F, B = (440, FLOOR), (180, FLOOR)
    hip = (310 + 10 * k, FLOOR - 285 + 100 * k)
    kf, kb = ik(hip, F, 160, 160, -1), ik(hip, B, 160, 160, -1)
    sh = (hip[0] + 5, hip[1] - 190); hand = (sh[0] + 20, sh[1] + 150)
    spine(img, hip, sh, [(sh, hand)], [(hip, kb), (kb, B), (B, (B[0] + 45, FLOOR)), (hip, kf), (kf, F), (F, (F[0] + 50, FLOOR))], -90)

def piegamenti(img, t):
    k = smooth(t); toe = (110, FLOOR); hand = (510, FLOOR)
    h = 190 - 120 * k; sx = toe[0] + math.sqrt(430 ** 2 - h ** 2); sh = (sx, FLOOR - h)
    el = ik(sh, hand, 105, 105, 1); hip = ((toe[0] + sh[0]) / 2, (toe[1] + sh[1]) / 2)
    ang = math.degrees(math.atan2(sh[1] - toe[1], sh[0] - toe[0]))
    line(img, toe, hip, 20); line(img, hip, sh, 24); head(img, sh, ang); line(img, sh, el, 14, ORANGE); line(img, el, hand, 14, ORANGE)

def plank(img, t):
    toe = (110, FLOOR); el = (480, FLOOR - 8); sh = (480, FLOOR - 120 + 3 * math.sin(2 * math.pi * t * 3))
    hip = ((toe[0] + sh[0]) / 2, (toe[1] + sh[1]) / 2 - 8)
    line(img, toe, hip, 20); line(img, hip, sh, 24); head(img, sh, -20); line(img, sh, (sh[0] + 100, FLOOR - 10), 14, ORANGE)
    cv2.ellipse(img, (620, 190), (46, 46), -90, 0, 360 * t, ORANGE, 10, cv2.LINE_AA)  # il cerchio che si riempie: tieni la posizione

def jumping(img, t):
    k = smooth(t); cx = 360; jump = 24 * k
    hip = (cx, FLOOR - 310 - jump); sh = (cx, hip[1] - 190); spread = 25 + 115 * k
    for sg in (-1, 1):
        foot = (cx + sg * spread, FLOOR - jump * 0.9); mid = ((hip[0] + foot[0]) / 2 + sg * 12, (hip[1] + foot[1]) / 2)
        line(img, hip, mid, 18); line(img, mid, foot, 18)
    line(img, hip, sh, 24); head(img, sh, -90)
    for sg in (-1, 1):
        theta = 90 - sg * (22 + 135 * k)   # lungo il corpo -> sopra la testa
        el = pol(sh, 90, theta); hand = pol(el, 90, theta); line(img, sh, el, 14, ORANGE); line(img, el, hand, 14, ORANGE)

def ponte(img, t):
    k = smooth(t); sh = (110, FLOOR - 14); foot = (500, FLOOR)
    phi = -34 * k; hip = pol(sh, 330, phi); hip = (hip[0], hip[1] - 4)
    knee = ik(hip, foot, 160, 160, -1)
    line(img, sh, hip, 24); head(img, sh, 180 - 5)
    line(img, hip, knee, 18); line(img, knee, foot, 18); line(img, foot, (foot[0] + 50, FLOOR), 18)
    line(img, sh, (sh[0] + 190, FLOOR - 8), 14, ORANGE)

def climber(img, t):
    p = smooth(t); hand = (520, FLOOR); sh = (480, FLOOR - 230); hip = (180, FLOOR - 150)
    legs = []
    for q in (p, 1 - p):
        foot = (-0 + 70 + (1 - q) * 0 + (-250 + 330 * q) + 60, FLOOR - 12 - 120 * math.sin(math.pi * q))
        knee = ik(hip, foot, 160, 160, -1)
        legs += [(hip, knee), (knee, foot)]
    for a, b in legs: line(img, a, b, 18)
    line(img, hip, sh, 24); head(img, sh, -25); el = (sh[0] + 20, (sh[1] + hand[1]) / 2); line(img, sh, el, 14, ORANGE); line(img, el, hand, 14, ORANGE)

def polpacci(img, t):
    k = smooth(t); foot = (330, FLOOR); lift = 38 * k
    ankle = (330, FLOOR - lift); toe = (330 + 60, FLOOR); heel = (330 - 25, FLOOR - lift * 1.6)
    hip = (330, FLOOR - 310 - lift); knee = ik(hip, ankle, 160, 150, -1)
    sh = (330, hip[1] - 190); hand = (sh[0] + 6, sh[1] + 190)
    for a, b in [(hip, knee), (knee, ankle), (ankle, toe), (ankle, heel)]: line(img, a, b, 18)
    line(img, hip, sh, 24); head(img, sh, -90); line(img, sh, hand, 14, ORANGE)

EX = {
 'squat': (squat, 'Squat', '3 serie da 12 · livello base', 'Schiena dritta, ginocchia in linea con le punte dei piedi.', 2.0),
 'affondi': (affondi, 'Affondi', '3 serie da 10 per gamba · livello base', 'Busto eretto, il ginocchio davanti non supera la punta.', 2.4),
 'piegamenti': (piegamenti, 'Piegamenti', '3 serie da 8 · livello base', 'Corpo in linea retta. Facile: appoggia le ginocchia.', 2.0),
 'plank': (plank, 'Plank', '3 serie da 30 secondi · livello base', 'Addome contratto, schiena piatta, respira.', 6.0),
 'jumping-jack': (jumping, 'Jumping jack', '3 serie da 20 · livello base', 'Atterra sulle punte, braccia fino sopra la testa.', 1.0),
 'ponte-glutei': (ponte, 'Ponte glutei', '3 serie da 15 · livello base', 'Spingi sui talloni e stringi i glutei in alto.', 2.4),
 'mountain-climber': (climber, 'Mountain climber', '3 serie da 20 secondi · livello medio', 'Mani sotto le spalle, ginocchia al petto a turno.', 1.4),
 'polpacci': (polpacci, 'Sollevamenti sui polpacci', '3 serie da 15 · livello base', 'Sali sulle punte lentamente e scendi con controllo.', 2.0),
}

def render(name):
    fn, title, sub, tip, period = EX[name]
    base = bg(title, sub, tip)
    os.makedirs(OUT, exist_ok=True); tmp = os.path.join(OUT, name + '.tmp.mp4'); dst = os.path.join(OUT, name + '.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
    n = FPS * SEC
    for i in range(n):
        img = base.copy(); tt = (i / FPS) / period; t = tt % 1.0
        fn(img, t)
        if name != 'plank':
            cv2.putText(img, f'{int(tt) + 1}', (W - 110, 130), cv2.FONT_HERSHEY_DUPLEX, 2.4, (255, 190, 150), 4, cv2.LINE_AA)
        p.stdin.write(img.tobytes())
    p.stdin.close(); assert p.wait() == 0
    os.replace(tmp, dst); print(name, os.path.getsize(dst) // 1024, 'KB')

if __name__ == '__main__':
    for n in (sys.argv[1:] or EX): render(n)
