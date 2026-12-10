"""Aliado staff headshot processor.
Downloads the photo at PHOTO_URL (temporary share link, never stored in git),
removes the background (rembg, open source), puts it on white, centers the face,
saves a 240x240 JPG in m/<hash>.jpg and records STAFF_ID -> file in m/photos.json."""
import hashlib, io, json, os, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageOps
from rembg import remove, new_session
import pillow_heif; pillow_heif.register_heif_opener()  # read iPhone HEIC photos

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
OUT = ROOT / "m"
INDEX = OUT / "photos.json"
SALT = "aliado-staff-photo"
SIZE = 240

def face_box(rgb):
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = casc.detectMultiScale(gray, 1.1, 6, minSize=(gray.shape[1] // 12,) * 2)
    return max(faces, key=lambda f: f[2] * f[3]) if len(faces) else None

def process(path, session):
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    im.thumbnail((1600, 1600))
    cut = remove(im, session=session)                      # RGBA, transparent bg
    white = Image.new("RGB", cut.size, "white")
    white.paste(cut, mask=cut.split()[3])
    arr = np.array(white)
    f = face_box(np.array(im))
    W, H = white.size
    if f is not None:
        x, y, w, h = f
        side = int(w * 2.9)                                 # head + shoulders
        cx, cy = x + w / 2, y + h / 2 + h * 0.22           # face slightly above center
    else:                                                   # fallback: subject bbox
        ys, xs = np.where(np.array(cut.split()[3]) > 20)
        x0, x1, y0 = xs.min(), xs.max(), ys.min()
        side = int((x1 - x0) * 1.15)
        cx, cy = (x0 + x1) / 2, y0 + side / 2
    side = min(side, W, H)
    left = int(min(max(cx - side / 2, 0), W - side))
    top = int(min(max(cy - side / 2, 0), H - side))
    crop = white.crop((left, top, left + side, top + side)).resize((SIZE, SIZE), Image.LANCZOS)
    return crop

def main():
    if os.environ.get("GITHUB_EVENT_PATH"):   # read payload from file so the link never shows in public logs
        p = json.load(open(os.environ["GITHUB_EVENT_PATH"]))["client_payload"]
        url, sid = p["url"], str(p["id"]).strip()
    else:
        url, sid = os.environ["PHOTO_URL"], os.environ["STAFF_ID"].strip()
    if not sid.isdigit():
        sys.exit("bad staff id")
    import urllib.request
    raw = urllib.request.urlopen(url, timeout=60).read()
    idx = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    name = hashlib.sha1(f"{SALT}:{sid}".encode()).hexdigest()[:12] + ".jpg"
    process(io.BytesIO(raw), new_session("u2net_human_seg")).save(OUT / name, "JPEG", quality=90)
    idx[sid] = name
    INDEX.write_text(json.dumps(idx, indent=1, sort_keys=True))
    print("ok", sid, name)

if __name__ == "__main__":
    main()
