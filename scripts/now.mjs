// Fecha y hora local para la bitácora.
const d = new Date();
const p = (n) => String(n).padStart(2, '0');
console.log(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`);
