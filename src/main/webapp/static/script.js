const LIMITS = {
    x: {name: 'X', min: '-5', max: '5'},
    y: {name: 'Y', min: '-3', max: '5'},
    r: {name: 'R', min: '2', max: '5'}
};
const NUMBER_RE = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;
const MAX_LENGTH = 20;

const form = document.getElementById('form');
const inputs = {
    x: document.getElementById('x'),
    y: document.getElementById('y'),
    r: document.getElementById('r')
};
const errBox = document.getElementById('error');

const normalize = raw => raw.trim().replace(',', '.');
const showError = msg => { errBox.textContent = msg || ''; };

function parseDecimal(s) {
    const neg = s.startsWith('-');
    let [intPart, fracPart = ''] = s.replace(/^[+-]/, '').split('.');
    intPart = intPart.replace(/^0+/, '');
    fracPart = fracPart.replace(/0+$/, '');
    const zero = intPart === '' && fracPart === '';
    return {neg: neg && !zero, intPart, fracPart};
}

function compareAbs(a, b) {
    if (a.intPart.length !== b.intPart.length) return a.intPart.length < b.intPart.length ? -1 : 1;
    if (a.intPart !== b.intPart) return a.intPart < b.intPart ? -1 : 1;
    const len = Math.max(a.fracPart.length, b.fracPart.length);
    const fa = a.fracPart.padEnd(len, '0');
    const fb = b.fracPart.padEnd(len, '0');
    if (fa === fb) return 0;
    return fa < fb ? -1 : 1;
}


function compareDecimal(a, b) {
    const pa = parseDecimal(a);
    const pb = parseDecimal(b);
    if (pa.neg !== pb.neg) return pa.neg ? -1 : 1;
    const abs = compareAbs(pa, pb);
    return pa.neg ? -abs : abs;
}

function validateValue(key, raw) {
    const {name, min, max} = LIMITS[key];
    const s = normalize(raw);
    if (s === '') return {ok: false, error: `Введите ${name}`};
    if (s.length > MAX_LENGTH) return {ok: false, error: `${name}: не больше ${MAX_LENGTH} символов`};
    if (!NUMBER_RE.test(s)) return {ok: false, error: `${name} должен быть числом`};
    if (compareDecimal(s, min) <= 0 || compareDecimal(s, max) >= 0) {
        return {ok: false, error: `${name} должен быть в интервале (${min}; ${max})`};
    }
    return {ok: true, value: s};
}

function validateForm() {
    let firstError = null;
    for (const key of ['x', 'y', 'r']) {
        const res = validateValue(key, inputs[key].value);
        inputs[key].classList.toggle('invalid', !res.ok);
        if (!res.ok && firstError === null) firstError = res.error;
    }
    return firstError;
}

form.addEventListener('submit', e => {
    const error = validateForm();
    showError(error);
    if (error) {
        e.preventDefault();
        return;
    }
    for (const key of ['x', 'y', 'r']) inputs[key].value = normalize(inputs[key].value);
});

for (const key of ['x', 'y', 'r']) {
    inputs[key].addEventListener('input', () => {
        inputs[key].classList.remove('invalid');
        showError('');
    });
}

function currentR() {
    const res = validateValue('r', inputs.r.value);
    return res.ok ? {num: Number(res.value), str: res.value} : null;
}

const canvas = document.getElementById('plot');
const ctx = canvas.getContext('2d');
const UNIT = 40;
const AXIS_LIMIT = 6;
const NOMINAL_R = 4;
const cx = canvas.width / 2;
const cy = canvas.height / 2;

const toPxX = x => cx + x * UNIT;
const toPxY = y => cy - y * UNIT;

function drawArea(r) {
    ctx.fillStyle = '#3399ff';

    ctx.fillRect(toPxX(0), toPxY(r / 2), r * UNIT, (r / 2) * UNIT);

    ctx.beginPath();
    ctx.moveTo(toPxX(0), toPxY(0));
    ctx.lineTo(toPxX(-r / 2), toPxY(0));
    ctx.lineTo(toPxX(0), toPxY(r / 2));
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(toPxX(0), toPxY(0));
    ctx.arc(toPxX(0), toPxY(0), (r / 2) * UNIT, Math.PI / 2, Math.PI, false);
    ctx.closePath();
    ctx.fill();
}

function drawAxes(r) {
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000';
    ctx.lineWidth = 1;
    ctx.font = '12px Arial';

    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(canvas.width, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, canvas.height);
    ctx.moveTo(canvas.width - 10, cy - 4); ctx.lineTo(canvas.width, cy); ctx.lineTo(canvas.width - 10, cy + 4);
    ctx.moveTo(cx - 4, 10); ctx.lineTo(cx, 0); ctx.lineTo(cx + 4, 10);
    ctx.stroke();

    ctx.fillText('x', canvas.width - 12, cy - 8);
    ctx.fillText('y', cx + 8, 12);

    const tick = (value, label) => {
        ctx.beginPath();
        ctx.moveTo(toPxX(value), cy - 4); ctx.lineTo(toPxX(value), cy + 4);
        ctx.moveTo(cx - 4, toPxY(value)); ctx.lineTo(cx + 4, toPxY(value));
        ctx.stroke();
        ctx.fillText(label, toPxX(value) - 8, cy + 18);
        ctx.fillText(label, cx + 8, toPxY(value) + 4);
    };

    if (r === null) {
        tick(NOMINAL_R, 'R');
        tick(NOMINAL_R / 2, 'R/2');
        tick(-NOMINAL_R / 2, '-R/2');
        tick(-NOMINAL_R, '-R');
    } else {
        for (let i = -AXIS_LIMIT + 1; i < AXIS_LIMIT; i++) {
            if (i !== 0) tick(i, String(i));
        }
    }
}

function drawPoint(x, y, hit) {
    ctx.beginPath();
    ctx.arc(toPxX(x), toPxY(y), 4, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#47da8c' : '#da2020';
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.stroke();
}

function readPoints() {
    return Array.from(document.querySelectorAll('#results tbody tr[data-x]')).map(tr => ({
        x: Number(tr.dataset.x),
        y: Number(tr.dataset.y),
        r: Number(tr.dataset.r),
        hit: tr.dataset.hit === 'true'
    }));
}

const POINTS = readPoints();

function redraw() {
    const r = currentR();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawArea(r === null ? NOMINAL_R : r.num);
    drawAxes(r);
    if (r === null) return;
    for (const p of POINTS) {
        if (p.r === r.num) drawPoint(p.x, p.y, p.hit);
    }
}

inputs.r.addEventListener('input', redraw);

function eventToCoords(ev) {
    const box = canvas.getBoundingClientRect();
    const k = canvas.width / box.width;
    return {
        x: ((ev.clientX - box.left) * k - cx) / UNIT,
        y: (cy - (ev.clientY - box.top) * k) / UNIT
    };
}

function fmt(v) {
    const s = v.toFixed(3);
    return Number(s) === 0 ? '0' : s;
}

canvas.addEventListener('click', ev => {
    const r = currentR();
    if (r === null) {
        const rError = validateValue('r', inputs.r.value).error;
        inputs.r.classList.add('invalid');
        showError(`Невозможно определить координаты: задайте корректный R. ${rError}`);
        return;
    }

    const {x, y} = eventToCoords(ev);
    const xs = fmt(x);
    const ys = fmt(y);
    const xCheck = validateValue('x', xs);
    const yCheck = validateValue('y', ys);
    if (!xCheck.ok || !yCheck.ok) {
        showError(`Клик вне допустимой области: ${(xCheck.ok ? yCheck : xCheck).error}`);
        return;
    }
    showError('');

    const url = new URL(form.action, window.location.href);
    url.searchParams.set('x', xs);
    url.searchParams.set('y', ys);
    url.searchParams.set('r', r.str);
    window.location.href = url.toString();
});

redraw();
