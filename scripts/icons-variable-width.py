#!/usr/bin/env python3
"""
可变线宽图标（参考 weihuasongguo.com/variable-width）：把 assets/icons 的等宽描边图标
转成可变线宽的填充轮廓，写到 assets/icons-vw/。

引擎是 @weihuasongguo/variable-width-svg（Apache-2.0，0.1 实验版，纯 Python、本地计算）。不随仓库分发，
用时下载解包，把它的 python/engine 目录传进来：

    curl -sL https://registry.npmjs.org/@weihuasongguo/variable-width-svg/-/variable-width-svg-0.1.0.tgz | tar -xz -C /tmp/vw
    python3 scripts/icons-variable-width.py /tmp/vw/package/python/engine

这个脚本补引擎没做的两件事：
1. 路径规范化：引擎只认绝对坐标的 M L H V C Z；lucide 风格图标用了相对坐标、圆弧（a）、平滑曲线（s），
   这里全部换成绝对 M / L / C / Z（圆弧按标准算法拆成三次贝塞尔）；<svg> 上的描边属性抄到每条路径上。
2. 线宽方案（引擎不推断设计意图，每条路径要给 recipe）：
   - 开放线条：沿长度（pchip）两端收细、最急的拐弯处最粗；没有明显拐弯就中段最粗；很短的线条保持等宽
   - 闭合形状（圆、矩形、Z 封口的路径）：按 y 上细下粗，不破坏左右对称
   填充图标（pause、stop）原样拷贝。
"""
import json
import math
import re
import sys
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/icons'
OUT = ROOT / 'assets/icons-vw'
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)

# 线宽（SVG 单位，原图 1.5）
END = 1.15      # 开放线条两端
PEAK = 1.85     # 拐弯处
MID = 1.7       # 没有明显拐弯时的中段
TOP, BOTTOM = 1.3, 1.7   # 闭合形状上 / 下
SHORT = 3.0     # 短于这个长度的线条保持等宽
BEND = math.radians(40)  # 转角超过它才算拐弯

PRESENTATION = ('fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin')


# ---- 路径规范化 ----
TOKEN = re.compile(r'[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')


def arc_to_cubics(p0, rx, ry, phi, large, sweep, p1):
    """SVG 圆弧 → 三次贝塞尔（W3C 附录 F.6）"""
    if rx == 0 or ry == 0 or p0 == p1:
        return [(p0, p1, p1)]
    rx, ry = abs(rx), abs(ry)
    cos, sin = math.cos(phi), math.sin(phi)
    dx, dy = (p0[0] - p1[0]) / 2, (p0[1] - p1[1]) / 2
    x1 = cos * dx + sin * dy
    y1 = -sin * dx + cos * dy
    lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry)
    if lam > 1:
        rx, ry = rx * math.sqrt(lam), ry * math.sqrt(lam)
    num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
    den = rx * rx * y1 * y1 + ry * ry * x1 * x1
    co = math.sqrt(max(0, num / den)) * (-1 if large == sweep else 1)
    cx1, cy1 = co * rx * y1 / ry, -co * ry * x1 / rx
    cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2
    cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2
    ang = lambda ux, uy, vx, vy: math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry)
    dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry)
    if not sweep and dt > 0:
        dt -= 2 * math.pi
    elif sweep and dt < 0:
        dt += 2 * math.pi
    n = max(1, math.ceil(abs(dt) / (math.pi / 2)))
    step = dt / n
    k = 4 / 3 * math.tan(step / 4)
    point = lambda t: (cx + rx * math.cos(t) * cos - ry * math.sin(t) * sin, cy + rx * math.cos(t) * sin + ry * math.sin(t) * cos)
    deriv = lambda t: (-rx * math.sin(t) * cos - ry * math.cos(t) * sin, -rx * math.sin(t) * sin + ry * math.cos(t) * cos)
    out = []
    for i in range(n):
        a, b = t1 + i * step, t1 + (i + 1) * step
        pa, pb, da, db = point(a), point(b), deriv(a), deriv(b)
        out.append(((pa[0] + k * da[0], pa[1] + k * da[1]), (pb[0] - k * db[0], pb[1] - k * db[1]), pb))
    out[-1] = (out[-1][0], out[-1][1], p1)
    return out


def normalize_d(d):
    """→ [(cmd, points)]，cmd ∈ M L C Z，全是绝对坐标"""
    toks = TOKEN.findall(d)
    i, cmd = 0, None
    cur = start = (0.0, 0.0)
    last_ctrl = None
    out = []

    def num():
        nonlocal i
        v = float(toks[i]); i += 1
        return v

    while i < len(toks):
        if re.fullmatch(r'[A-Za-z]', toks[i]):
            cmd = toks[i]; i += 1
        rel = cmd.islower()
        c = cmd.upper()
        ox, oy = cur if rel else (0, 0)
        if c == 'Z':
            out.append(('Z', []))
            cur = start
            last_ctrl = None
            continue
        if c == 'M':
            cur = (ox + num(), oy + num()); start = cur
            out.append(('M', [cur]))
            cmd = 'l' if rel else 'L'
            last_ctrl = None
        elif c == 'L':
            cur = (ox + num(), oy + num()); out.append(('L', [cur])); last_ctrl = None
        elif c == 'H':
            cur = ((cur[0] if rel else 0) + num(), cur[1]); out.append(('L', [cur])); last_ctrl = None
        elif c == 'V':
            cur = (cur[0], (cur[1] if rel else 0) + num()); out.append(('L', [cur])); last_ctrl = None
        elif c == 'C':
            c1 = (ox + num(), oy + num()); c2 = (ox + num(), oy + num()); p = (ox + num(), oy + num())
            out.append(('C', [c1, c2, p])); cur = p; last_ctrl = c2
        elif c == 'S':
            c1 = (2 * cur[0] - last_ctrl[0], 2 * cur[1] - last_ctrl[1]) if last_ctrl else cur
            c2 = (ox + num(), oy + num()); p = (ox + num(), oy + num())
            out.append(('C', [c1, c2, p])); cur = p; last_ctrl = c2
        elif c == 'Q':
            q = (ox + num(), oy + num()); p = (ox + num(), oy + num())
            c1 = (cur[0] + 2 / 3 * (q[0] - cur[0]), cur[1] + 2 / 3 * (q[1] - cur[1]))
            c2 = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1]))
            out.append(('C', [c1, c2, p])); cur = p; last_ctrl = None
        elif c == 'A':
            rx, ry, phi, large, sweep = num(), num(), math.radians(num()), int(num()), int(num())
            p = (ox + num(), oy + num())
            for c1, c2, q in arc_to_cubics(cur, rx, ry, phi, large, sweep, p):
                out.append(('C', [c1, c2, q]))
            cur = p; last_ctrl = None
        else:
            raise ValueError(f'不支持的命令 {cmd}')
    return out


def split_subpaths(segs):
    subs, cur = [], []
    for s in segs:
        if s[0] == 'M' and cur:
            subs.append(cur); cur = []
        cur.append(s)
    if cur:
        subs.append(cur)
    return subs


def fmt(p):
    return f'{round(p[0], 3):g} {round(p[1], 3):g}'


def to_d(segs):
    return ' '.join(f"{c} {' '.join(fmt(p) for p in pts)}".strip() for c, pts in segs)


# ---- 线宽方案 ----
def polyline(segs):
    pts = []
    for c, ps in segs:
        if c in ('M', 'L'):
            pts.append(ps[0])
        elif c == 'C':
            p0 = pts[-1]
            for k in range(1, 9):
                t = k / 8
                pts.append(tuple((1 - t) ** 3 * p0[j] + 3 * (1 - t) ** 2 * t * ps[0][j] + 3 * (1 - t) * t * t * ps[1][j] + t ** 3 * ps[2][j] for j in (0, 1)))
    return pts


def recipe(segs, closed):
    pts = polyline(segs)
    if closed:
        ys = [p[1] for p in pts]
        lo, hi = min(ys), max(ys)
        if hi - lo < 2:
            return None
        return {'axis': 'y', 'domain': [lo, hi], 'interpolation': 'smoothstep', 'stops': [[0, TOP], [1, BOTTOM]]}
    lens = [0.0]
    for a, b in zip(pts, pts[1:]):
        lens.append(lens[-1] + math.dist(a, b))
    total = lens[-1]
    if total < SHORT:
        return None
    # 最急的拐弯：只看折线顶点（L 段之间、曲线与直线交界处）的转角
    best, at = 0.0, None
    for i in range(1, len(pts) - 1):
        a, b, c = pts[i - 1], pts[i], pts[i + 1]
        v1, v2 = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1])
        n1, n2 = math.hypot(*v1), math.hypot(*v2)
        if n1 < 1e-6 or n2 < 1e-6:
            continue
        turn = math.acos(max(-1, min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2))))
        if turn > best:
            best, at = turn, lens[i] / total
    if best >= BEND and at is not None and 0.12 < at < 0.88:
        stops = [[0, END], [at, PEAK], [1, END]]
    else:
        stops = [[0, END], [0.5, MID], [1, END]]
    return {'axis': 'length', 'interpolation': 'pchip', 'stops': stops}


def convert(path: Path, generate, settings):
    root = ET.parse(path).getroot()
    inherited = {k: root.attrib[k] for k in PRESENTATION if k in root.attrib}
    if inherited.get('stroke', 'none') == 'none':
        return path.read_text(), 'filled'
    for k in PRESENTATION:
        root.attrib.pop(k, None)
    # 每条子路径拆成独立 <path>，各自带描边属性：线宽方案按条给
    children = list(root)
    specs, index = {}, 0
    for el in children:
        tag = el.tag.rsplit('}', 1)[-1]
        for k, v in inherited.items():
            el.attrib.setdefault(k, v)
        if tag == 'path':
            subs = split_subpaths(normalize_d(el.attrib['d']))
            root.remove(el)
            for sub in subs:
                closed = sub[-1][0] == 'Z'
                p = ET.SubElement(root, f'{{{NS}}}path', {k: v for k, v in el.attrib.items() if k != 'd'})
                p.set('d', to_d(sub))
                r = recipe(sub, closed)
                if r:
                    specs[str(index)] = r
                index += 1
        elif tag in ('circle', 'rect', 'ellipse'):
            root.remove(el)
            root.append(el)
            # 闭合形状：y 方向上细下粗；包围盒由引擎规范化后的路径算，这里按属性估
            a = {k: float(el.attrib.get(k, 0)) for k in ('cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height')}
            lo, hi = (a['cy'] - (a['r'] or a['ry']), a['cy'] + (a['r'] or a['ry'])) if tag != 'rect' else (a['y'], a['y'] + a['height'])
            if hi - lo >= 2:
                specs[str(index)] = {'axis': 'y', 'domain': [lo, hi], 'interpolation': 'smoothstep', 'stops': [[0, TOP], [1, BOTTOM]]}
            index += 1
        else:
            raise ValueError(f'{path.name}: 不支持的元素 {tag}')
    source = ET.tostring(root, encoding='unicode')
    try:
        svg, measurements = generate.derive(source, specs, 1, settings, True, True)
        return svg, f'{len(measurements)} 条变宽'
    except Exception as first:
        # 退路：逐条去掉线宽方案重试，转不了的那条保持等宽（引擎在急弯处偏移出环时）
        kept = dict(specs)
        for key in list(specs):
            trial = {k: v for k, v in kept.items() if k != key}
            try:
                svg, measurements = generate.derive(source, trial, 1, settings, True, True)
                return svg, f'{len(measurements)} 条变宽（第 {int(key) + 1} 条保持等宽：{first}）'
            except Exception:
                continue
        raise first


def main():
    engine = Path(sys.argv[1]).resolve()
    sys.path.insert(0, str(engine))
    import generate  # noqa: E402
    settings = json.loads((engine / 'engine-v2.json').read_text())
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[2:])
    failed = []
    for path in sorted(SRC.glob('*.svg')):
        if only and path.stem not in only:
            continue
        try:
            svg, note = convert(path, generate, settings)
            (OUT / path.name).write_text(svg if svg.endswith('\n') else svg + '\n')
            print(f'✓ {path.name}: {note}')
        except Exception as error:  # 转不了的原样拷贝，列出来人工看
            (OUT / path.name).write_text(path.read_text())
            failed.append(f'{path.name}: {error}')
    subprocess.run(['node', str(ROOT / 'scripts/icons.ts')], check=True)
    if failed:
        print(f'\n{len(failed)} 个转不了，原样拷贝：')
        for line in failed:
            print('  ' + line)


if __name__ == '__main__':
    main()
