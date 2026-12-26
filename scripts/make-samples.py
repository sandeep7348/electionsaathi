"""Writes made-up answers onto the official forms, to show people how to fill them.
Needs: pip install pymupdf. Usage: python scripts/make-samples.py
A new file has a new version, so an administrator must approve it again. Positions are pixels at 110 dpi."""
import html, pathlib, pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'server'
K, INK = 72 / 110, (0.05, 0.2, 0.75)
NAME, PLACE, STATE, EPIC, ZERO10, TODAY = 'ASHA VERMA', 'JAIPUR', 'RAJASTHAN', 'ABC0000000', '0000000000', '15/01/2027'

class Page:
    def __init__(self, page):
        self.p, self.v = page, []
        for d in page.get_drawings():  # Every vertical line on the page, to find the edges of letter boxes.
            for i in d['items']:
                if i[0] == 'l' and abs(i[1].x - i[2].x) < 1: self.v.append((i[1].x, min(i[1].y, i[2].y), max(i[1].y, i[2].y)))
                elif i[0] == 're': self.v += [(i[1].x0, i[1].y0, i[1].y1), (i[1].x1, i[1].y0, i[1].y1)]
    def text(self, x, y, s, size=9.5, font='hebo'): self.p.insert_text((x * K, y * K), s, fontsize=size, fontname=font, color=INK)
    def mid(self, x, y, s, size=9.5):
        w = pymupdf.get_text_length(s, 'hebo', size); self.p.insert_text((x * K - w / 2, y * K + size * .36), s, fontsize=size, fontname='hebo', color=INK)
    def edges(self, x0, x1, y):
        out = []
        for x in sorted(x for x, a, b in self.v if a - .5 <= y * K <= b + .5 and x0 * K - 3 <= x <= x1 * K + 3):
            if not out or x - out[-1] > 5: out.append(x)
        return out
    def cells(self, x0, x1, y, s, cover=False):
        e = self.edges(x0, x1, y); assert len(e) - 1 >= len(s), (s, len(e) - 1)
        for a, b, c in zip(e, e[1:], s):
            if c == ' ': continue
            if cover: self.p.draw_rect((a + 1.5, y * K - 5.5, b - 1.5, y * K + 5.5), color=None, fill=(1, 1, 1))
            if ord(c[0]) > 0x900: self.p.insert_htmlbox((a - 3, y * K - 8, b + 3, y * K + 9), f'<p style="margin:0;text-align:center;font-size:9.5px;color:#0d33bf">{html.escape(c)}</p>')
            else: self.mid((a + b) / 2 / K, y, c)
    def each(self, xs, y, s):
        assert len(xs) == len(s), s
        for x, c in zip(xs, s): self.mid(x, y, c)
    def tick(self, x, y): self.p.draw_polyline([((x - 8) * K, y * K), ((x - 2) * K, (y + 7) * K), ((x + 10) * K, (y - 9) * K)], color=INK, width=1.8)
    def cross(self, x, y):
        for d in (1, -1): self.p.draw_line(((x - 7) * K, (y - 7 * d) * K), ((x + 7) * K, (y + 7 * d) * K), color=INK, width=1.8)
    def strike(self, x0, x1, y): self.p.draw_line((x0 * K, y * K), (x1 * K, y * K), color=INK, width=1.2)
    def sign(self, x, y): self.text(x, y, 'Asha Verma', 15, 'tiit')
    def photo(self, x0, y0, x1, y1):
        self.p.draw_rect((x0 * K, y0 * K, x1 * K, y1 * K), color=INK, fill=(.9, .93, 1), width=1); m = (x0 + x1) / 2; self.mid(m, (y0 + y1) / 2 - 9, 'PASTE YOUR', 9); self.mid(m, (y0 + y1) / 2 + 9, 'PHOTO HERE', 9)

def finish(doc, name):
    for page in doc:
        r = page.rect; f = pymupdf.Font('hebo'); s = 'SAMPLE - DO NOT SUBMIT'; w = f.text_length(s, 46); tw = pymupdf.TextWriter(r, opacity=.16, color=(.8, 0, 0)); c = pymupdf.Point(r.width / 2, r.height / 2)
        tw.append((c.x - w / 2, c.y + 15), s, font=f, fontsize=46); tw.write_text(page, morph=(c, pymupdf.Matrix(1, 1).prerotate(52)), overlay=True)
        page.insert_text((14, r.height - 8), 'Sample made by ElectionSaathi, an independent website. All details are made up. This is not an official document.', fontsize=8, fontname='hebo', color=(.75, 0, 0))
    doc.set_metadata({'title': f'SAMPLE - {name}', 'author': 'ElectionSaathi (independent)'}); doc.subset_fonts(); doc.save(ROOT / 'samples' / f'{name}.pdf', garbage=4, deflate=True); print(name, len(doc), 'pages')
def start(form, pages):
    doc = pymupdf.open(ROOT / 'official-documents' / f'{form}.pdf'); doc.select(range(pages)); return doc, [Page(p) for p in doc]
def officer(p, x, y, line): p.mid(x, y, '00'); p.text(line, y + 6, 'YOUR CONSTITUENCY')

def form6():
    doc, (a, b) = start('form-6', 2); officer(a, 486, 207, 600)
    a.cells(372, 722, 331, ['आ', 'शा']); a.cells(176, 722, 395, ['व', 'र्मा']); a.cells(372, 722, 480, 'ASHA'); a.cells(176, 722, 530, 'VERMA'); a.photo(752, 324, 878, 465)
    a.tick(65, 601); a.cells(48, 887, 665, ['र', 'मे', 'श', ' ', 'व', 'र्मा']); a.cells(48, 887, 715, 'RAMESH VERMA'); a.cells(461, 757, 758, ZERO10); a.text(385, 806, 'asha@example.com')
    a.tick(93, 864); a.cells(314, 668, 864, '0' * 12); a.tick(358, 934); a.cells(255, 550, 964, '14/08/2007', cover=True); a.tick(93, 1070)
    a.text(145, 1157, '12'); a.text(500, 1157, 'SAMPLE ROAD, SAMPLE NAGAR')
    for x, y, s in ((250, 1182, PLACE), (605, 1182, 'SAMPLE NAGAR'), (225, 1206, '000000'), (665, 1206, PLACE), (210, 1231, PLACE), (575, 1231, STATE)): a.text(x, y, s)
    b.tick(92, 155); b.text(210, 471, 'RAMESH VERMA'); b.text(700, 471, 'FATHER'); b.text(210, 502, EPIC); b.text(472, 589, PLACE); b.text(85, 614, PLACE); b.text(537, 614, STATE); b.text(622, 639, 'JUNE 2015')
    b.strike(27, 790, 727); b.strike(27, 806, 748); b.text(68, 837, TODAY); b.text(68, 858, PLACE); b.sign(560, 840); finish(doc, 'new-voter')

def form8(name, purpose, fill):
    doc, (a, b) = start('form-8', 2); officer(a, 479, 269, 595); a.cells(223, 875, 345, NAME); a.text(160, 381, EPIC); a.tick(93, 424); a.cells(314, 668, 424, '0' * 12); a.cells(515, 799, 497, ZERO10); a.text(210, 562, 'asha@example.com')
    a.tick(77, (0, 644, 674, 703, 733)[purpose]); fill(a, b); b.text(66, 978, TODAY); b.text(68, 999, PLACE); b.sign(530, 982); finish(doc, name)
def moved(a, b):
    for x, y, s in ((372, 855, '12'), (745, 855, 'SAMPLE ROAD'), (255, 876, PLACE), (602, 876, 'SAMPLE NAGAR'), (657, 897, PLACE), (225, 918, PLACE), (602, 918, STATE)): a.text(x, y, s)
    a.cells(279, 452, 891, '000000'); a.tick(77, 1022)
BOX = {'name': (78, 199), 'gender': (305, 199), 'dob': (531, 199), 'type': (78, 241), 'relation': (305, 241), 'address': (531, 241), 'mobile': (78, 284), 'photo': (305, 284)}
def correct(boxes, rows=(), photo=False, documents=1):
    def fill(a, b):
        for k in boxes: b.tick(*BOX[k])
        for y, s in zip((340, 373), rows): b.cells(44, 697, y, s)
        for i in range(documents): b.text(55, 451 + 28 * i, 'NAME OF THE DOCUMENT YOU ATTACH')
        if photo: b.photo(722, 195, 880, 390)
    return fill
def disability(a, b): b.tick(50, 801); b.mid(205, 829, '40'); b.tick(566, 829)

def form7():
    doc, (a,) = start('form-7', 1); officer(a, 478, 240, 592); a.cells(223, 871, 328, NAME); a.text(160, 363, EPIC); a.cells(224, 519, 386, ZERO10); a.tick(60, 458); a.tick(89, 501); a.tick(456, 730)
    for x, y, s in ((105, 789, 'RAMESH'), (355, 789, 'VERMA'), (710, 789, 'XYZ0000000'), (285, 828, '12'), (655, 828, 'SAMPLE ROAD'), (255, 860, PLACE), (602, 860, 'SAMPLE NAGAR'), (657, 881, PLACE), (225, 902, PLACE), (602, 902, STATE), (75, 1020, TODAY), (75, 1041, PLACE)): a.text(x, y, s)
    a.cells(279, 452, 875, '000000'); a.sign(560, 1022); finish(doc, 'deletion')

def form6a():
    doc, (a, b) = start('form-6a', 2)
    for x, y, s in ((300, 198, 'YOUR CONSTITUENCY'), (157, 263, 'ASHA'), (172, 322, 'VERMA'), (60, 380, 'RAMESH'), (254, 409, 'VERMA'), (325, 470, PLACE), (325, 501, PLACE), (325, 528, STATE), (157, 599, 'asha@example.com'), (372, 670, '12'), (229, 706, 'SAMPLE ROAD, SAMPLE NAGAR'), (229, 738, PLACE), (161, 768, PLACE), (420, 801, PLACE), (161, 985, 'WORK'), (583, 985, 'NAME OF AUTHORITY')): a.text(x, y, s)
    a.photo(738, 174, 890, 271); a.tick(331, 346); a.cross(610, 552); row = lambda first, last, n: [first + (last - first) * i / (n - 1) for i in range(n)]
    a.each([357, 393, 457, 492, 562, 597, 628, 664], 435, '14082000'); a.each(row(253, 566, 10), 627, ZERO10); a.each(row(695, 867, 6), 765, '000000'); a.each(row(169, 413, 8), 833, 'A0000000'); a.each(row(629, 874, 8), 832, '01012033'); a.each(row(291, 535, 8), 872, '02012023')
    a.each(row(543, 856, 10), 906, ZERO10); a.each(row(187, 431, 8), 945, '01062025'); a.each(row(603, 847, 8), 946, '31052028')
    b.tick(400, 94); b.each(row(626, 867, 8), 158, '10062025'); b.each(row(161, 332, 6), 329, '000000')
    for x, y, s in ((640, 198, '5'), (243, 232, 'SAMPLE STREET'), (212, 266, 'SAMPLE CITY'), (114, 300, 'SAMPLE STATE'), (575, 300, 'NAME OF COUNTRY'), (100, 951, 'SAMPLE CITY'), (92, 986, TODAY)): b.text(x, y, s)
    b.sign(660, 984); finish(doc, 'overseas')

form6(); form6a(); form7(); form8('moved', 1, moved); form8('replacement', 3, lambda a, b: b.tick(50, 625)); form8('disability', 4, disability)
form8('name', 2, correct(['name'], ['ASHA SHARMA'])); form8('birth-date', 2, correct(['dob'], ['14/08/2001'])); form8('gender', 2, correct(['gender'], ['FEMALE'])); form8('relative', 2, correct(['type', 'relation'], ['FATHER', 'RAMESH VERMA']))
form8('address-error', 2, correct(['address'], ['12 SAMPLE ROAD SAMPLE NAGAR', 'JAIPUR 000000'])); form8('mobile', 2, correct(['mobile'], [ZERO10])); form8('photo', 2, correct(['photo'], photo=True)); form8('correction', 2, correct(['name', 'dob'], ['ASHA SHARMA', '14/08/2001'], documents=2))
