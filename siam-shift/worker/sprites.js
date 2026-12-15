// The 24 × 26 sprite sheet is painted lazily. Each frame is shared across the city and the directory.
const citySprites = (() => {
  const frames = new Map(), portraits = new Map();
  const ink = '#21192d', chalk = '#fff6da', white = '#fffef5', steel = '#adb7cb', gold = '#ffd356';
  // Shadow, local colour, rim light.
  const carbon = ['#252032','#393550','#79668a'], silver = ['#645875','#b6b9ca','#f4eadf'],
    teal = ['#155667','#149c9f','#73e8ce'], pink = ['#902852','#fa5490','#ffb5c0'],
    plum = ['#53346f','#9654c7','#d192f3'], lilac = ['#654d90','#b796ed','#f1d1ff'],
    orange = ['#a83b26','#ff741e','#ffcb54'], ruby = ['#9d2037','#f53c33','#ff8d53'],
    cream = ['#a6714e','#edb969','#ffea9c'], brown = ['#492134','#8f4435','#d17a47'],
    navy = ['#202644','#384575','#5b76ac'], blue = ['#2b3785','#367ce4','#72ccff'],
    sky = ['#12618a','#19b5cc','#8dfaff'], olive = ['#344339','#648155','#aabf67'],
    lime = ['#417633','#a9d53a','#e5f65c'], lemon = ['#ad5d29','#f6ba2e','#ffe874'],
    whiteCoat = ['#81829e','#cad1e2','#fffcf1'], wine = ['#592341','#962d4f','#df5864'],
    jade = ['#136354','#3bac6b','#89e9a1'], coral = ['#ac3d45','#f36b55','#ffaf7b'],
    frost = ['#5685b7','#8cd3e0','#ccfaff'], khaki = ['#806340','#c59e6a','#edd090'],
    peach = ['#be5265','#ff987d','#ffd5b1'], copper = ['#6b2728','#b74830','#ed8859'];
  const skin = [
    ['#ac5346','#f49463','#ffc48a','#ffe1a7'],['#984532','#d66e47','#ef9756','#ffc47b'],
    ['#bd665c','#ffa576','#ffd4a4','#ffebc9'],['#623243','#9a4741','#bf6843','#ea9657'],
    ['#512738','#773b35','#995038','#cd7348']
  ];
  // Courier team colours are keyed to the player's persistent ID.
  const team = [ruby,blue,lime,plum,lemon,pink,teal,orange];
  // Courier, then residents in directory order.
  const cast = [
    [0,carbon,ruby], [0,silver,teal], [1,carbon,navy], [2,pink,pink], [1,brown,orange],
    [2,teal,plum], [0,brown,olive], [3,carbon,sky], [4,carbon,lime], [2,lilac,lilac],
    [1,brown,wine], [0,carbon,whiteCoat], [1,carbon,olive], [3,carbon,lemon], [4,carbon,blue],
    [0,ruby,navy], [1,plum,teal], [3,carbon,wine],
    // Dao to Bee (17–25)
    [0,carbon,whiteCoat], [1,carbon,whiteCoat], [2,brown,jade],
    [1,silver,coral], [2,silver,lilac], [3,carbon,orange],
    [1,carbon,navy], [0,silver,brown], [1,carbon,lemon],
    // Chai to Nook (26–34)
    [4,carbon,ruby], [0,carbon,teal], [2,copper,carbon],
    [1,carbon,pink], [0,brown,blue], [1,carbon,plum],
    [2,peach,sky], [3,whiteCoat,plum], [0,brown,cream],
    // Kiet to Pat (35–43)
    [1,carbon,teal], [3,whiteCoat,carbon], [0,carbon,plum],
    [0,copper,khaki], [2,frost,blue], [1,brown,ruby],
    [3,carbon,sky], [0,brown,jade], [4,carbon,blue],
    // Joy to Rose (44–49)
    [3,carbon,lilac], [1,carbon,olive], [2,carbon,blue],
    [0,cream,carbon], [2,pink,jade], [1,copper,navy]
  ];

  function frame(id, step, bob, blink) {
    const key = [id,step,bob,blink].join('/');
    if (frames.has(key)) return frames.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 24; canvas.height = 26;
    const ctx = canvas.getContext('2d'), rows = Array.from({length:26},() => Array(24));
    const uniform = id < 0 && team[-id-1];
    if(uniform) id = -1;
    const [shade,h,jacket] = cast[id+1] || cast[0];
    const j = uniform || jacket;
    const [s0,s1,s2,s3] = skin[shade];
    let dy = 0;
    function r(col,x,y,w=1,b=1) {
      for (let i=y+dy;i<y+dy+b;i++) if (rows[i]) rows[i].fill(col,x,x+w);
    }
    function round(col,x,y,w,b) {
      r(col,x+1,y,w-2,b); r(col,x,y+1,w,b-2);
    }

    // Shoes lead the step. The near hand swings in the opposite direction.
    const leg = (x,lift) => {
      const cloth = id===1 ? navy : id===4 ? plum : id===16 ? wine : id===44 ? pink :
        [30,43].includes(id) ? blue : [24,42,45].includes(id) ? khaki : carbon;
      r(ink,x,20,4,5-lift);
      r(cloth[1],x,20,3,3-lift); r(cloth[2],x,21,1,2-lift);
      if([7,26,27,32,41].includes(id)) { r(s2,x,21,3); r(white,x,22,3); }
      r(id===7 ? orange[1] : id===-1 ? j[1] : cloth[0],x,23-lift,4);
      r(id===16 ? brown[1] : chalk,x,24-lift,4);
      r(steel,x,24-lift); r(white,x+3,23-lift);
    };
    leg(13+step,step<0 ? 1:0); leg(8-step,step>0 ? 1:0);
    dy = bob;
    const sleeve = (x,near) => {
      r(ink,x,15,4,5); r(j[0],x,15,3,4); r(j[1],x,15,2,3); r(j[2],x,15,2);
      if([-1,7,15,27,29].includes(id)) r(chalk,x,17,3);
      if([1,16,33,45].includes(id)) r(gold,x,18,3);
      if(id===26 || id===41) { r(s1,x,15,3,4); r(s2,x,15,2,4); r(chalk,x,18,3); }
      r(s0,x,19,3,2); r(s2,x+1,19,2,2); r(s3,x+1,19);
      if(!near) r(s1,x,19,2,2);
    };
    sleeve(16-step,false);
    if([2,5,10,15,19,23,27,31,32,40,44,46,49].includes(id)) {
      round(h[0],4,7,14,10); r(h[1],4,9,2,6); r(h[2],4,11,1,2);
    }
    if([-1,6,13,22,29,42,45,47].includes(id)) {
      const bag = id===6 ? orange : id===13 ? blue : id===42 ? olive : id===47 ? teal : carbon;
      round(ink,3,13,6,8); r(bag[1],4,14,4,6);
      r(bag[2],4,14,3); r(bag[0],4,17,3,3); r(chalk,4,16,2);
    }
    // Jacket, collar, and details belonging to each profession.
    r(ink,7,14,10,7); r(j[0],8,14,9,6); r(j[1],8,14,8,5); r(j[2],8,15,2,4);
    r(s0,11,13,4,3); r(s2,12,14,3);
    if ([-1,0,1,2,3,5,8,9,10,11,14,16,22,24,25,28,33,38,39,40,45,46,47,48].includes(id)) {
      r(chalk,11,15,4,5); r(white,12,15,2,5); r(j[2],10,15,1,2);
      r(j[0],11,17,1,3); r(j[0],14,17,1,3);
    }
    if(id===-1 || id===6) {
      for(let k=0;k<6;k++) r(ink,8+k,14+k,2);
      r(gold,11,17,2); r(carbon[0],12,18,5,3); r(carbon[2],12,18,5); r(chalk,14,19);
    } else if(id===1 || id===16 || id===0) {
      r(id===0 ? orange[1] : id===1 ? ruby[0] : carbon[1],12,15,2,4);
      r(gold,15,16,2); if(id===16) r(ink,11,15,4,2);
    } else if(id===2 || id===8) {
      r(id===2 ? plum[1] : teal[1],11,15,4,2); r(gold,12,16,2);
      r(j[0],8,20,9); r(j[1],8,20,8); r(white,9,20);
    } else if(id===4 || id===12) {
      r(id===4 ? carbon[1] : chalk,11,14,4,3);
      r(j[0],10,17,6,3); r(j[1],10,17,5,2); r(gold,10,16); r(gold,15,16);
      r(id===4 ? teal[2] : brown[1],12,18,2);
    } else if(id===7) {
      r(white,10,15,2); r(white,14,15,2); r(white,8,19,9);
      r(carbon[0],12,16,3); r(carbon[0],14,17); r(carbon[0],13,18);
    } else if(id===10) {
      r(teal[1],11,15,3,5); r(blue[1],15,16,2); r(blue[1],15,17);
    } else if(id===13 || id===15) {
      r(j[2],11,15,4); r(chalk,12,16,1,2); r(chalk,14,16,1,2);
      r(id===13 ? j[0] : carbon[0],10,18,6,2);
    }
    sleeve(5+step,true);
    if (id===5) {
      r(brown[0],5,18,4,3); r(orange[1],5,18,3,2);
      r(lime[0],6,15,1,3); r(lime[1],4,15,2,2); r(lime[2],7,15,2);
    }
    if(id===8) { r(brown[0],5,16,4,5); r(chalk,5,16,3,4); r(pink[1],6,17,2,2); }
    if(id===10) { r(white,4,16,4,3); r(teal[1],5,17,2); }
    if(id===11) {
      r(ink,10,14,1,4); r(ink,16,14,1,4); r(ink,10,17,7,4); r(steel,10,17,7);
      r(steel,12,18,3,2); r(navy[0],13,18,2,2); r(sky[2],13,18); r(ruby[1],11,18);
    }
    if(id===14) { r(lemon[1],6,18,2,3); r(lemon[2],7,19); r(steel,12,16,3,2); }

    // Head, including back hair, ears and the stepped jawline.
    if([10,15,23,27,44].includes(id)) {
      round(h[0],1,3,6,10); round(h[1],1,3,5,9); r(h[2],2,4,2);
      r(h[2],1,7,1,2); r(id===10 ? teal[2] : gold,5,4,2,4);
    }
    if([4,8,31,32,36,46].includes(id)) { round(h[0],4,3,16,11); r(h[1],18,6,2,6); }
    if(id===5) { round(cream[0],2,4,20,5); }
    if(id===17 || id===40) {
      round(h[0],2,1,8,8); round(h[1],2,1,7,6); r(h[2],4,2,3); r(h[2],3,3);
      r(id===17 ? sky[2] : ruby[2],4,5,3,2); r(gold,3,4,2);
    }
    if(id===19 || id===49) {
      for(const x of (id===19 ? [3,18] : [3])) {
        for(let k=0;k<5;k++) {
          round(h[0],x+k%2,5+k*2,4,5);
          r(h[1],x+k%2,6+k*2,3,2); r(h[2],x+k%2,6+k*2);
        }
        r(id===19 ? lime[2] : lilac[2],x,15,4,2);
      }
    }
    round(h[0],5,2,14,10); r(ink,7,9,11,4); r(ink,9,13,8); r(ink,10,14,6);
    r(s0,7,5,11,7); r(s1,8,6,10,6); r(s1,9,12,8); r(s1,10,13,6);
    r(s2,9,7,9,5); r(s2,10,12,7); r(s2,11,13,4);
    r(s3,12,8,3,2); r(s3,13,10); r(s0,5,9,3,3); r(s2,5,9,2,2); r(s1,6,10);
    r(s1,9,11,2); r(s1,16,11,2); r(s0,13,12,2);
    if([-1,2,7,12,15,17,20,22,23,26,27,29,31,32,38,43,48].includes(id)) r(s0,15,11);
    if(id===9 || id===35) {
      r(h[0],8,11,2,2); r(h[0],10,12,7,3); r(h[1],10,12,6,2); r(ink,12,12,3);
      r(h[2],11,13,1,1); r(h[1],12,14,3);
    }
    if(id===20 || id===33) {
      r(h[0],10,12,7); r(h[1],11,11,5); r(h[2],11,11,2); r(h[1],10,12,2); r(h[1],15,12,2);
      if(id===33) r(h[1],12,13,3,2);
    }
    if([2,4,5,8,12,15,17,19,21,23,27,32,36,38,40,44,46,49].includes(id)) {
      r(gold,6,11,1,2); r(white,6,11);
    }
    for(const x of [9,15]) {
      r(h[0],x,7,3);
      if(blink){ r(ink,x,9,3); continue; }
      r(white,x,8,3,2); r(ink,x+1,8,2,3); r(white,x+1,8);
      r(carbon[2],x+1,10);
      if([1,2,4,8,10,15,17,19,21,23,25,27,29,31,32,34,36,38,40,42,44,46,49].includes(id)) r(ink,x,8);
    }

    // Swept fringe with layered highlights. Alternate haircuts override this silhouette below.
    round(h[0],5,1,14,6); r(h[1],5,3,13,2); r(h[1],7,1,9,4);
    r(h[2],7,2,5); r(h[2],6,3,2); r(h[2],14,2,2);
    r(h[0],6,5,3,4); r(h[1],6,4,2,4); r(h[0],9,6,2,1);
    r(h[1],10,3,2,3); r(h[0],12,5,2,2); r(h[1],13,5);
    r(h[1],15,3,2,3); r(h[2],16,4,2);
    if([24,28,30,33,39,47].includes(id)) {
      round(h[0],4,3,9,5); round(h[1],5,2,9,5); r(h[1],8,1,11,3);
      r(h[2],10,1,7); r(h[2],8,2,4); r(h[2],6,3,3); r(h[2],5,4,2);
      r(h[0],12,6,6); r(h[1],13,5,4); r(h[2],15,4,3);
      if(id===39) { r(h[1],13,5,2,4); r(h[2],13,5,1,3); }
    }
    if([0,8,22,25,35,40,47].includes(id)) {
      const rim = ({0:teal[0],22:orange[1],25:lemon[1],35:copper[1],40:wine[0],47:teal[1]})[id] || ink;
      for(const x of [8,14]) {
        r(rim,x+1,7,3); r(rim,x+1,11,3); r(rim,x,8,1,3); r(rim,x+4,8,1,3);
        r(id===0 ? teal[2] : lilac[2],x+1,8);
        if(id===25) { r(ink,x+1,8,3,3); r(sky[2],x+1,8,2); r(sky[1],x+1,9); }
      }
      r(rim,13,8); r(rim,6,8,2);
    }
    if(id===0) { r(silver[1],8,6,2); r(silver[1],15,6,3); r(silver[2],9,6); }
    if([-1,1,6,29,37,45].includes(id)) {
      const hat = id===6 ? orange : id===29 ? jade : id===37 ? khaki : j;
      round(hat[0],4,2,15,5); r(hat[0],7,1,10); r(hat[1],5,3,13,3); r(hat[1],7,1,9,3);
      r(hat[2],7,2,5); r(hat[2],5,3,2); r(hat[2],5,4,1,2);
      r(hat[0],5,2); r(hat[1],6,2);
      if(id===6 || id===29) {
        r(ink,8,2,1,3); r(ink,11,2,1,3); r(chalk,14,2,2,4);
        r(hat[1],5,6,3,2); r(ink,7,9,1,3); r(ink,8,11,1,2);
        if(id===29) { r(pink[1],5,3,13,2); r(chalk,12,2,3,4); r(gold,13,3,2,2); }
      } else {
        r(ink,9,5,12,2); r(ink,20,6,2); r(id===1 ? gold : hat[1],9,5,11);
        r(hat[2],10,5,4); r(hat[2],19,5,2);
        r(id===1 ? gold : chalk,14,2,2,3); r(id===1 ? gold : chalk,13,3,4);
        r(hat[0],15,3); r(ink,8,6,1,2);
        if(id===-1) {
          r(j[0],9,5,2); r(j[0],18,5,2);
          r(j[2],12,2); r(j[2],16,2); r(j[2],18,4);
          r(ink,10,6,11); r(carbon[2],10,6,5); r(carbon[1],15,6,4);
          r(carbon[1],6,7,2,2); r(carbon[2],7,7);
        }
      }
    }
    if([2,3,7,13,21,22,38].includes(id)) {
      const locks = id===2 ? [[2,1,6],[16,1,6]] : [[4,3,4],[6,1,4],[9,2,4],[12,1,5],[16,3,4]];
      for (const [x,y,w] of locks) {
        round(h[0],x,y,w,w); round(h[1],x,y,w-1,w-1); r(h[2],x+1,y+1,2);
      }
      if(id===2) {
        r(pink[0],7,1,1,4); r(pink[0],16,1,1,4);
        r(pink[2],3,2,1,2); r(pink[2],17,2,1,2);
        r(gold,6,5,2,2); r(gold,16,5,2,2); r(chalk,6,5); r(chalk,16,5);
        r(pink[2],10,2,3);
      }
      if(id===3) {
        r(ink,5,4,14,2);
        for(const x of [8,14]) {
          round(ink,x,2,6,5); round(gold,x,2,5,5); r(orange[0],x+1,3,3,3);
          r(sky[1],x+1,3,3,2); r(white,x+1,3);
        }
      }
      if(id===13) { r(ink,4,7,3,5); r(blue[2],4,7,2,4); r(blue[0],4,8,1,2); }
      if(id===21 || id===38) {
        for (const x of [3,18]) for(const y of [4,7,10]) {
          round(h[0],x,y,4,4); r(h[1],x,y+1,3,2); r(h[2],x+1,y+1,2);
        }
        if(id===21) { r(gold,5,10,2,3); r(gold,18,10,2,3); r(white,5,10); }
      }
    }
    if([4,8,31,32,36,46].includes(id)) {
      r(h[1],4,5,3,8); r(h[2],5,5,1,5); r(h[0],7,6,1,7);
      r(h[1],7,5,6); r(h[1],14,5,4); r(h[2],18,6,1,3);
      if(id===4) { r(gold,5,6,3); r(gold,5,8,2); }
    }
    if([5,16,12,42,43].includes(id)) {
      const hat = id===12 ? whiteCoat : id===42 ? khaki : cream;
      round(hat[0],5,1,14,6); r(hat[1],5,3,13,3); r(hat[1],6,1,11,3);
      r(hat[2],7,1,7); r(hat[2],5,3,3); r(hat[2],6,2,4);
      if(id===12) {
        r(chalk,6,3,6,2); r(chalk,13,2,4,2); r(chalk,15,4,3);
        round(cream[2],4,2,5,5); r(cream[1],6,3,2,2); r(chalk,5,3);
      } else {
        const band = id===16 ? wine : id===43 ? blue : olive;
        r(band[0],5,4,14,2); r(band[id===16 ? 1 : 2],6,4,12);
        r(hat[0],2,6,20); r(hat[1],2,5,19); r(hat[2],3,5,8);
        if(id===5) { round(white,5,3,4,4); r(lemon[1],6,4,2,2); }
      }
    }
    if([9,23,41,44].includes(id)) {
      const band = id===41 ? navy : id===44 ? plum : ruby;
      round(band[0],2,4,4,5); r(band[1],2,5,2,3); r(band[0],4,4,15,3);
      r(band[1],4,4,14,2); r(band[2],5,4,7); r(white,13,5,2);
      if(id===41) { r(navy[1],6,2,12,3); r(navy[2],7,1,10); r(white,10,3,2); }
    }
    if(id===14) {
      r(carbon[0],5,3,5,4); r(carbon[1],5,4,3,4);
      r(ruby[0],9,2,10,4); r(ruby[1],10,1,4,4); r(ruby[1],14,2,4,3);
      r(ruby[2],10,1,3); r(orange[2],12,2,1,2); r(ruby[1],16,1,3,2); r(gold,6,11,2);
    }
    if(id===15) {
      r(ink,5,4,14,2); round(teal[2],8,2,12,5); r(teal[0],9,3,10,3);
      r(sky[1],9,3,4,2); r(sky[1],15,3,4,2); r(white,10,3,2); r(white,16,3,2);
    }
    // Workwear and props for the other residents. Keep large silhouettes legible on the map.
    if(id===18 || id===34) {
      const toque = id===18 ? whiteCoat : cream;
      for(const x of [4,9,14]) {
        round(toque[0],x,1,7,5); round(toque[1],x,1,6,4); r(toque[2],x+1,1,4); r(toque[2],x,2,2,2);
      }
      r(toque[2],6,4,12,2); r(toque[1],6,6,12); r(toque[0],11,6,6);
      if(id===34) { r(wine[1],5,4,14); r(white,12,4,2); }
    }
    if([18,21,30,35,43].includes(id)) {
      const apron = id===18 ? navy : id===35 ? brown : j;
      r(chalk,9,15,7,4);
      r(apron[0],9,15,2,6); r(apron[0],15,15,2,6); r(apron[0],9,17,8,4);
      r(apron[1],9,17,7,3); r(gold,10,16); r(gold,15,16); r(apron[2],11,18,3);
      if(id===18) { r(white,12,18); r(white,14,18); r(ruby[1],11,15,4); }
      if(id===21) { r(gold,11,15,4); r(gold,12,16,2); r(sky[2],13,16); }
      if(id===30) { r(gold,9,15,2,6); r(gold,15,15,2,4); r(ink,9,17); r(ink,9,19); r(ink,16,17); }
      if(id===35) { round(gold,4,15,5,5); r(white,5,16,3,3); r(ink,6,16,1,2); r(ink,7,17); }
      if(id===43) { r(lime[1],6,14,1,4); r(lime[2],4,14,2,2); r(lime[2],7,13,2,2); r(brown[1],5,17,3); }
    }
    if(id===17 || id===34) {
      const scarf = id===17 ? blue : ruby;
      r(scarf[0],8,14,9,3); r(scarf[1],8,14,8,2); r(scarf[1],10,16,2,4); r(scarf[2],8,14,6);
      if(id===34) { r(chalk,9,15); r(chalk,11,14); r(chalk,13,15); r(chalk,15,14); r(chalk,10,18,2); }
      if(id===17) { r(brown[1],18,14,1,6); r(ink,18,12,1,3); r(chalk,18,15); r(blue[2],10,17,1,3); }
    }
    if(id===19) {
      r(olive[0],8,19,9,2); r(gold,11,19,3); r(lime[2],11,15,4);
      r(white,4,16,5,3); r(lime[1],5,16,3); r(steel,5,19,3);
    }
    if(id===20) {
      r(chalk,9,15,2); r(chalk,15,15,2); r(ink,13,16); r(ink,13,18);
      round(ruby[0],4,15,5,5); round(ruby[1],4,15,4,4); r(white,5,16); r(lime[1],6,14,2);
    }
    if(id===22 || id===47) {
      r(cream[1],4,15,6,5); r(chalk,4,15,5,4); r(sky[1],5,17,3); r(lime[1],7,16,2);
      r(ruby[1],5,16); r(teal[1],11,15,4); r(teal[1],12,16,2,2);
      if(id===47) { r(cream[2],17,15,2,4); r(white,17,15,2); }
    }
    if(id===23) {
      r(cream[2],5,13,1,7); r(cream[2],18,13,1,7); r(white,9,17,8,2);
      r(ruby[1],9,19,8,3); r(ink,9,22,8); r(chalk,11,19,1,3); r(chalk,15,19,1,3);
    }
    if(id===24) {
      round(ink,2,11,6,6); round(sky[2],3,12,4,4); r(white,4,13,2); r(ink,5,16,2,3);
      r(olive[1],12,15,2,4); r(gold,15,16);
    }
    if(id===25 || id===48) {
      r(h[0],5,4,14,2); r(h[1],6,2,6,4); r(h[1],12,2,6,3); r(h[2],7,2,4);
      r(h[1],13,5,2,2); r(h[2],15,3,4);
      if(id===25) { r(pink[1],10,16,3,2); r(blue[1],13,18,3); r(ink,14,17); }
      if(id===48) {
        round(lemon[0],1,11,6,7); round(cream[2],1,11,5,5); r(ink,2,13); r(ink,5,13);
        r(ruby[1],2,15,4); r(blue[1],2,16,4,3); r(chalk,3,17,2);
      }
    }
    if(id===26 || id===41) {
      r(white,8,14,2,6); r(white,16,14,1,6); r(chalk,10,16,6,3);
      r(ink,11,16,1,3); r(ink,13,16,2); r(ink,14,17,1,2);
      if(id===26) {
        r(s1,6,5,13,2); r(s2,9,5,9,2); r(s1,6,7,3,2); r(h[1],6,2,11,3);
        r(h[2],7,2,5); r(h[0],6,3,2,4); r(ink,9,3); r(ink,14,4); r(ink,16,2);
      }
    }
    if(id===27) {
      r(white,5,4,14,2); r(blue[1],10,5,12,2); r(sky[2],12,5,9);
      r(chalk,10,15,1,4); r(chalk,15,15,1,4); r(gold,12,18,3);
    }
    if(id===28 || id===33 || id===46) {
      r(id===28 ? ruby[0] : ink,11,15,5,2); r(gold,13,15); r(gold,13,18);
      if(id===28) { r(steel,4,16,4,4); r(white,4,16,3,3); r(orange[1],4,16,3); }
      if(id===33) { r(chalk,19,11,1,8); r(gold,18,18,2); }
      if(id===46) {
        r(chalk,5,5,3); r(brown[0],5,13,2,8); round(copper[1],3,17,6,5); round(copper[1],4,15,4,3);
        r(cream[2],5,16,1,5); r(ink,7,18,1,2);
      }
    }
    if(id===29) {
      r(white,11,15,4); r(chalk,11,16,1,3); r(chalk,15,16,1,3); r(pink[0],10,19,6);
      round(plum[1],2,12,3,11); r(white,2,14,2); r(gold,3,19,2); r(ink,1,14); r(ink,1,20);
    }
    if(id===31 || id===37) {
      const headset = id===31 ? lemon : carbon;
      round(headset[0],3,6,5,7); round(headset[1],3,6,4,6); r(headset[2],4,7,1,3);
      r(ink,6,11,2,1); r(ink,8,12,3); r(ink,10,11,2,2);
      if(id===31) { r(gold,5,2,2,5); r(gold,7,1,9); r(gold,17,3,2,3); r(gold,18,7,2,4); }
      if(id===37) { r(ink,10,16,5,3); r(steel,11,16,3); r(lime[1],13,18); }
    }
    if(id===32 || id===36) {
      r(chalk,11,15,4); r(id===32 ? blue[1] : silver[1],8,19,9,2);
      r(id===32 ? sky[2] : white,9,19,7);
      if(id===32) {
        for(const [x,y] of [[5,5],[5,15],[17,16]]) { round(chalk,x-1,y-1,4,4); r(gold,x,y,2,2); }
      } else {
        r(pink[1],5,4,3); r(pink[1],5,6,3); r(pink[1],4,15,1,5);
        for(const y of [15,17,19]) r(pink[2],5,y,2);
      }
    }
    if(id===38) {
      round(ink,2,11,5,6); round(steel,3,12,3,3); r(white,3,12,2);
      r(ruby[1],2,15,5,2); r(ink,4,17,2,2); r(blue[1],13,16,3,2);
    }
    if(id===39) {
      round(plum[0],4,16,5,5); round(lilac[1],4,16,4,4); r(white,5,17,1,2);
      r(gold,5,14,2,2); r(lilac[2],11,15,4);
    }
    if(id===40) { r(blue[0],4,14,5,7); r(blue[1],4,14,4,6); r(gold,5,16,3); r(chalk,4,20,4); }
    if(id===42) {
      r(ink,9,14,1,5); r(ink,15,14,1,5); r(ink,9,17,7,2);
      for(const x of [8,14]) { round(ink,x,16,4,5); r(steel,x+1,17,2); r(sky[1],x+1,19,2); }
    }
    if(id===44) { r(pink[1],8,18,9,2); r(white,10,15,5); r(gold,12,16,2); }
    if(id===45) { r(gold,13,2,3,3); r(olive[1],12,15,2,5); r(gold,15,16,2); r(ink,9,19,8); }
    if(id===49) {
      for(const [x,y] of [[6,5],[13,17]]) { r(gold,x-1,y,3); r(gold,x,y-1,1,3); r(white,x,y); }
      r(sky[2],10,16); r(white,15,18); r(sky[2],8,19);
    }
    // One solid pixel around the silhouette keeps the actor visible on any road.
    for(let y=0;y<26;y++) for(let x=0;x<24;x++) {
      const col = rows[y][x];
      if(!col && !(rows[y][x-1] || rows[y][x+1] || rows[y-1]?.[x] || rows[y+1]?.[x])) continue;
      ctx.fillStyle = col || ink;
      ctx.fillRect(x,y,1,1);
    }
    frames.set(key,canvas);
    return canvas;
  }

  function draw(ctx,id,x,y,height,t=0,walking=false,facing=1) {
    const phase = Math.floor(t*8)%4, step = walking ? [0,1,0,-1][phase] : 0;
    const offset = Math.abs(id+1);
    const bob = walking ? (phase%2===0 ? 1 : 0) : Math.floor(t*1.6+offset*1.3)%2;
    const sprite = frame(id,step,bob,(t+offset*1.17)%4.6<.14 && t>0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x),Math.round(y));
    if(facing<0) ctx.scale(-1,1);
    const hw = Math.round(height*12/26);
    ctx.drawImage(sprite,-hw,-Math.round(height),hw*2,Math.round(height));
    ctx.restore();
  }
  function avatar(id,size=80) {
    const key = id+'/'+size;
    if(!portraits.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame(id,0,0,false),0,0,24,21,-size*.07,0,size*1.14,size);
      portraits.set(key,canvas.toDataURL('image/png'));
    }
    return portraits.get(key);
  }
  return { draw, avatar };
})();
function drawActor(ctx,id,x,y,height,t=0,walking=false,facing=1) {
  citySprites.draw(ctx,id,x,y,height,t,walking,facing);
}
function portrait(id,size=80) {
  return citySprites.avatar(id,size);
}
