// Use the original figure's coordinate system so the ornament follows the diagram at every scale.
export function illuminate(svg, goddess) {
  const figure = svg.querySelector('.shiva-fig,.devi-fig');
  const repeats = (num, fn) => Array.from({length:num},(_,i)=>
    `<g transform="rotate(${360*i/num})">${fn(i)}</g>`).join('');
  const round = (r, opacity, w=1.5) => `<circle r="${r}" opacity="${opacity}" stroke-width="${w}"/>`;
  const leaf = goddess
    ? 'M0 -162 Q-57 -234 0 -315 Q57 -234 0 -162 M0 -195 Q-24 -238 0 -291 Q24 -238 0 -195'
    : 'M0 -188 L-27 -216 0 -294 27 -216Z M0 -212 L-12 -229 0 -269 12 -229Z';
  const rays = repeats(96,i=>`<path d="M0 -321V-${i%6===0?376:i%2?330:341}" opacity=".66"/>`);
  figure.querySelector('.fig-body').insertAdjacentHTML('beforebegin', `
    <defs>
      <radialGradient id="aura-gilt">
        <stop offset="0" stop-color="#ffe4ad"/><stop offset=".39" stop-color="#ffcd79" stop-opacity=".56"/>
        <stop offset="1" stop-color="${goddess?'#ff8c34':'#95d3ff'}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="aura-robe" x1="0" y1="0" x2="0.1" y2="1">
        <stop stop-color="${goddess?'#561125':'#17345d'}"/>
        <stop offset=".36" stop-color="${goddess?'#360b20':'#081937'}" stop-opacity=".98"/>
        <stop offset="1" stop-color="${goddess?'#24091c':'#071122'}" stop-opacity=".82"/>
      </linearGradient>
    </defs>
    <g transform="translate(0 -704)" fill="none" stroke="#ffdc96" stroke-width="1.5">
      <circle r="495" fill="url(#aura-gilt)" stroke="none"/>
      ${[161,172,187,293,307,317,353].map((r,i)=>round(r,i%2?.86:.47)).join('')}
      ${rays}
      ${repeats(24,i=>`<path d="${leaf}" opacity="${i%2?.68:.86}" fill="#ffb959" fill-opacity=".055"/>
      <circle cy="-300" r="4" fill="#ffe7b9"/>
      <path d="M0 -176L-3 -183 0 -190 3 -183Z" fill="#fff2c6"/>`)}
      ${repeats(16,()=>'<path d="M0 -340L4 -354 0 -367 -4 -354Z" fill="#fff2cd"/>')}
    </g>
    <g stroke="#ffda97" fill="none" transform="translate(0 -26)">
      ${round(608,.25)}${round(628,.44)}${round(635,.25)}
      ${repeats(120,i=>`<path d="M0 -611V-${i%5?619:629}" opacity=".52" stroke-width="1.6"/>`)}
      ${repeats(12,()=>'<path d="M0 -615L6 -630 0 -646 -6 -630Z" fill="#ffd996"/>')}
    </g>`);
  const tassel = `<g fill="none" stroke="#ffda8c" stroke-width="2">
    <circle cx="94" cy="-643" r="16"/><circle cx="94" cy="-643" r="10"/>
    <path d="M94 -627q-19 16 0 29q19-13 0-29Z" fill="#e1b475"/>
    <path d="M13 -700Q35 -719 67 -706 M9 -695Q33 -676 62 -698" stroke-linecap="round"/>
    ${goddess?'<circle cx="37" cy="-693" r="6" fill="#fbd888"/>':''}
    ${[0,1,2,3].map(i=>`<path d="M80 -737 Q${130+14*i} -607 ${121+27*i} -505" opacity=".52"/>`).join('')}
    </g>`;
  figure.insertAdjacentHTML('beforeend',`<g class="aura-details">${tassel}<g transform="scale(-1 1)">${tassel}</g>
    <path d="M0 -691 Q-1 -670 -9 -660 Q-3 -654 6 -658 M-14 -631 Q0 -634 14 -631" stroke="#ffdeb0" fill="none" stroke-width="2.5"/>
    ${goddess?'<path fill="none" stroke="#ffcf83" stroke-width="2" d="M-86 -774 Q0 -827 86 -774 M-72 -779 L-64 -836 -37 -803 0 -869 37 -803 64 -836 72 -779Z M0 -788 L-11 -806 0 -831 11 -806Z"/>':''}
    </g>`);
}
