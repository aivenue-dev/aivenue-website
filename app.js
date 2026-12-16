const examples = [
  ["aivenue — terminal", `<b>❯</b> aivenue

<b>◆ Aivenue</b>  <small>~/projects/storefront</small>

<b>›</b> Add tests for expired discount codes and run them.

<em>✓</em> Read    <small>src/discounts.ts</small>
<em>✓</em> Edited  <small>tests/discounts.test.ts</small>  <em>+24</em>
<em>✓</em> Ran     <small>npm test</small>  ·  12 tests passed`],
  ["discounts.ts — editor", `<small>src / discounts.ts</small>

<b>›</b> Reject expired discounts before applying them.

<small>  12 </small> export function applyDiscount(cart, code) {
<em>+ 13    if (code.expiresAt <= Date.now()) {
+ 14      return cart;
+ 15    }</em>
<small>  16 </small>   return reducePrice(cart, code.amount);
<small>  17 </small> }`],
  ["review — CI/CD", `<b>❯</b> git diff HEAD~1 | aivenue -p "Review this change"

<b>◆ Aivenue</b>  <small>Reviewing 2 files</small>

<em>✓</em> Expired codes leave the cart total unchanged.
<em>✓</em> Tests cover both valid and expired codes.

<b>Suggestion</b>  Add a test for a code that expires
exactly at checkout.`]
];
const buttons = document.querySelectorAll('.switch button');
function showExample(index) {
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  document.querySelector('#title').textContent = examples[index][0];
  document.querySelector('#demo').innerHTML = examples[index][1];
}
buttons.forEach((button, i) => button.onclick = () => showExample(i));
showExample(0);

// Draw at a low resolution so ridges and trees share the same pixel grid.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function landscape() {
  const w = canvas.width = Math.ceil(canvas.clientWidth / 3);
  const h = canvas.height = 217;
  let seed = 176;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0,0,0,145);
  sky.addColorStop(0,'white');
  sky.addColorStop(.65,'#ffe9ee');
  sky.addColorStop(1,'#ffb5bb');
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  function pixel(x,y,width=1,height=1) {
    ctx.fillRect(Math.round(x),Math.round(y),width,height);
  }
  ctx.fillStyle = '#ffffffab';
  for(let i=0;i<52;i++){
    const x=random()*w, y=30+random()*76;
    for(let j=0;j<6;j++) pixel(x+random()*22,y+random()*3,Math.floor(random()*18));
  }
  const colors = ['#ffd4df','#ffb3c6','#f784a2','#dc4d78','#a62452','#731637','#430f29'];
  colors.forEach((color,layer)=>{
    let noise=0;
    ctx.fillStyle=color;
    for(let x=0;x<w;x++){
      const t=x/w;
      noise=noise*.91+(random()-.5)*3;
      const valley=Math.sin(t*Math.PI);
      const y=Math.round(50+layer*22+valley*65+noise+10*Math.sin(t*21+layer*4)+5*Math.sin(t*49+layer));
      pixel(x,y,1,h);
      if(layer<4){
        for(let j=0;j<6;j++) pixel(x,y-random()*5);
      }else if(random()<.32){
        const size=Math.round((layer-3)*(2+random()*8));
        pixel(x,y-size,1,size);
        for(let k=2;k<size;k++){
          const r=Math.floor(k*.21*(.45+random()*.7));
          pixel(x-r,y-size+k,2*r+1);
        }
      }
    }
  });
}
new ResizeObserver(landscape).observe(canvas);
