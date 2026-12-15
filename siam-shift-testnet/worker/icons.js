function logo(){
  const bits={
   A:['01111110','11111111','11000011','11000011','11111111','11111111','11000011','11000011'],
   G:['01111110','11111111','11000000','11001111','11001111','11000011','11111111','01111110'],
   E:['1111111','1111111','1100000','1111110','1111110','1100000','1111111','1111111'],
   N:['11100011','11110011','11111011','11011111','11001111','11000111','11000011','11000011'],
   T:['11111111','11111111','00011000','00011000','00011000','00011000','00011000','00011000'],
   Q:['011111100','111111110','110000110','110000110','110000110','110011110','111111110','011111110','000000111'],
   U:['11000011','11000011','11000011','11000011','11000011','11000011','11111111','01111110'],
   S:['01111110','11111111','11000000','11111110','01111111','00000011','11111111','11111110']
  };
  function word(w,x,y){
    let d='';
    for(const letter of w){
      const glyph=bits[letter];
      glyph.forEach((row,j)=>{for(const run of row.matchAll(/1+/g))d+='M'+(x+run.index)+' '+(y+j)+'h'+run[0].length+'v1h-'+run[0].length+'z'});
      x+=glyph[0].length+1;
    }
    return d;
  }
  const top = word('AGENT', 3, 0);
  const bottom = word('QUESTS', 2, 9.5);
  const stripes = 'M47 0h6v2h-6zM47 3h5v2h-5zM47 6h4v2h-4z';
  const outline = top + bottom + stripes;
  return `<svg viewBox="0 0 59 22" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent Quests">
    <defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff795"/><stop offset=".19" stop-color="#ffe641"/><stop offset=".62" stop-color="#ffd323"/><stop offset="1" stop-color="#ff991f"/></linearGradient></defs>
    <g transform="translate(4.4 1.5) skewX(-12)">
      <g stroke="#101328" stroke-width="2.3" fill="#101328">
        <path d="${outline}"/><path transform="translate(.4 1.5)" d="${outline}"/>
      </g>
      <path d="${top}" transform="translate(0 .65)" fill="#83a1d7"/>
      <path d="${top}" fill="#fffdf1"/>
      <path d="${stripes}" fill="#ffb92b"/>
      <path d="${bottom}" transform="translate(0 .7)" fill="#d55722"/>
      <path d="${bottom}" fill="url(#gold)"/>
    </g>
  </svg>`;
}
const glyphs={
 wallet:'M20 9V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-3M3 7h15M22 9h-7a3 3 0 0 0 0 6h7ZM16 12h.01',

 settings:'M10 3H14L15 6L18 7L21 7L23 11L20 13L20 15L21 18L17 21L14 19H10L7 21L3 18L4 15V12L1 10L3 6L7 7L9 6Z M16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12',
 audio:'M2 9H6L11 4V20L6 15H2Z M15 8Q19 12 15 16M18 5Q25 12 18 19',
 mute:'M2 9H6L11 4V20L6 15H2Z M16 9L22 15M22 9L16 15',
 pin:'M12 22Q4 14 4 9A8 8 0 1 1 20 9Q20 14 12 22Z M15 9A3 3 0 1 0 9 9A3 3 0 1 0 15 9',
 target:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V6M12 18V23M1 12H6M18 12H23M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
 close:'M5 5L19 19M5 19L19 5',check:'M3 12L9 18L21 5',
 pencil:'M3 21L4 16L17 3L21 7L8 20Z M14 6L18 10',
 random:'M3 5H6C11 5 12 18 17 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 8Q15 5 17 5H21M18 2L21 5L18 8',
 download:'M12 3V15M6 10L12 16L18 10M3 15V21H21V15',
 compress:'M5 12H19',more:'M5 12H19M12 5V19',
 max:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
 train:'M5 16V6Q5 3 9 3H15Q19 3 19 6V16Q19 18 17 18H7Q5 18 5 16M5 11H19M8 18L5 21M16 18L19 21M8 14H9M15 14H16M12 3V11',
 mall:'M3 8L5 3H19L21 8Q21 12 15 10Q12 12 9 10Q3 12 3 8M5 11V21H19V11M10 21V15H14V21',
 school:'M2 10L12 4L22 10L12 16Z M6 13V18Q12 22 18 18V13M22 10V17',
 tree:'M9 17Q1 17 5 10Q4 5 9 6Q12 -1 16 6Q21 5 20 11Q24 18 15 17M12 13V22M9 22H15',
 clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L16 14',
 trophy:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 13 7 12M18 5H22Q22 13 17 12M12 15V21M7 21H17'
};
function ico(name,size=22){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>'}
const play='<svg aria-hidden="true" width="21" height="21" fill="currentColor" viewBox="0 0 16 16"><path d="M2 1h3v1h2v2h3v1h2v2h2v2h-2v2h-2v1H7v2H5v1H2z"/></svg>';
